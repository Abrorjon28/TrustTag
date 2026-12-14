import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { AppNotification } from '../types';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useInbox } from '../context/InboxContext';
import { useTranslation } from '../locales/i18n';
import { Icon, IconName, useTheme } from '../design';
import { dayKey, dayLabel, formatWhen } from '../utils/time';
import { Badge, Button, Divider, EmptyState, ListRow, Sheet, Skeleton, Text, useToast } from './ui';

interface NotificationModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectNotification?: (linkId: string | null) => void;
  onRequireAuth?: () => void;
}

interface DayGroup {
  key: string;
  label: string;
  items: AppNotification[];
}

function iconFor(type?: string | null): IconName {
  switch (type) {
    case 'NEW_MESSAGE':
      return 'chat';
    case 'TRADE_PAID':
    case 'WALLET_TOPUP':
    case 'WALLET_CREDIT':
      return 'shield';
    case 'TRADE_SHIPPED':
      return 'package';
    case 'TRADE_COMPLETED':
      return 'check-circle';
    case 'TRADE_DISPUTED':
    case 'DISPUTE_OPENED':
    case 'DISPUTE_RESOLVED':
      return 'flag';
    default:
      return 'bell';
  }
}

function stripLeadingEmoji(raw: string): string {
  return raw.replace(/^(?:[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]\uFE0F?\u200D?)+\s*/u, '').trim() || raw;
}

export const NotificationModal: React.FC<NotificationModalProps> = ({
  visible,
  onClose,
  onSelectNotification,
  onRequireAuth,
}) => {
  const { currentUser } = useAuth();
  const { markAllRead, markOneRead } = useInbox();
  const { t, lang } = useTranslation();
  const { colors, radii, space } = useTheme();
  const toast = useToast();

  const userId = currentUser?.id ?? '';
  const [reloadKey, setReloadKey] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [busyAll, setBusyAll] = useState(false);
  const [dataState, setDataState] = useState<{
    key: string;
    items: AppNotification[];
    unread: number;
    error: boolean;
  } | null>(null);

  const loadKey = userId ? `${userId}:${reloadKey}` : '';

  useEffect(() => {
    if (!visible || !userId) return;
    let active = true;
    const reqKey = loadKey;
    api
      .getNotifications(userId)
      .then((res) => {
        if (!active) return;
        setDataState({
          key: reqKey,
          items: Array.isArray(res.notifications) ? res.notifications : [],
          unread: Number(res.unreadCount) || 0,
          error: false,
        });
      })
      .catch(() => {
        if (!active) return;
        setDataState((prev) => ({
          key: reqKey,
          items: prev?.key.startsWith(`${userId}:`) ? prev.items : [],
          unread: prev?.key.startsWith(`${userId}:`) ? prev.unread : 0,
          error: true,
        }));
      })
      .finally(() => {
        if (active) setRefreshing(false);
      });
    return () => {
      active = false;
    };
  }, [visible, userId, loadKey]);

  const isSameUser = Boolean(userId && dataState?.key.startsWith(`${userId}:`));
  const notifications = useMemo(() => (isSameUser && dataState ? dataState.items : []), [isSameUser, dataState]);
  const unreadCount = isSameUser && dataState ? dataState.unread : 0;
  const loadError = isSameUser && dataState?.error && notifications.length === 0;
  const isLoading = Boolean(visible && userId && !refreshing && dataState?.key !== loadKey);

  const groups = useMemo<DayGroup[]>(() => {
    const map = new Map<string, DayGroup>();
    const labels = { today: t.ntToday, yesterday: t.ntYesterday };
    for (const item of notifications) {
      const k = dayKey(item.createdAt);
      const existing = map.get(k);
      if (existing) {
        existing.items.push(item);
      } else {
        map.set(k, {
          key: k,
          label: dayLabel(item.createdAt, lang, labels),
          items: [item],
        });
      }
    }
    return Array.from(map.values());
  }, [notifications, lang, t.ntToday, t.ntYesterday]);

  const relativeTime = useCallback(
    (iso: string) => {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return '';
      const diffMins = Math.floor((Date.now() - d.getTime()) / 60_000);
      if (diffMins < 1) return t.ntJustNow;
      if (diffMins < 60) return t.ntMinAgo.replace('{n}', String(diffMins));
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return t.ntHourAgo.replace('{n}', String(diffHours));
      return formatWhen(iso, lang);
    },
    [lang, t.ntJustNow, t.ntMinAgo, t.ntHourAgo],
  );

  const handleMarkAll = async () => {
    if (!userId || unreadCount === 0 || busyAll) return;
    setBusyAll(true);
    try {
      await markAllRead();
      setDataState((prev) =>
        prev
          ? {
              ...prev,
              unread: 0,
              items: prev.items.map((n) => ({ ...n, isRead: true })),
            }
          : prev,
      );
    } catch {
      toast.show(t.trErrorGeneric, { tone: 'danger' });
    } finally {
      setBusyAll(false);
    }
  };

  const handlePress = (item: AppNotification) => {
    if (!item.isRead) {
      setDataState((prev) =>
        prev
          ? {
              ...prev,
              unread: Math.max(0, prev.unread - 1),
              items: prev.items.map((n) => (n.id === item.id ? { ...n, isRead: true } : n)),
            }
          : prev,
      );
      void markOneRead(item.id).catch(() => {});
    }
    if (item.linkId && onSelectNotification) {
      onClose();
      onSelectNotification(item.linkId);
    }
  };

  const renderBody = () => {
    if (!currentUser) {
      return (
        <EmptyState
          icon="bell"
          title={t.ntGuestTitle}
          message={t.ntGuestSub}
          actionLabel={onRequireAuth ? t.signInBtn : undefined}
          onAction={onRequireAuth}
        />
      );
    }

    if (isLoading && notifications.length === 0) {
      return (
        <View style={{ gap: space.md, paddingVertical: space.md }}>
          {[0, 1, 2, 3].map((row) => (
            <View key={row} style={[styles.skeletonRow, { gap: space.md }]}>
              <Skeleton width={40} height={40} radius={20} />
              <View style={[styles.flex, { gap: space.xs }]}>
                <Skeleton width="65%" height={14} />
                <Skeleton width="90%" height={12} />
              </View>
            </View>
          ))}
        </View>
      );
    }

    if (loadError) {
      return (
        <EmptyState
          icon="clock"
          title={t.ntLoadError}
          actionLabel={t.ntRetry}
          onAction={() => setReloadKey((k) => k + 1)}
        />
      );
    }

    if (notifications.length === 0) {
      return <EmptyState icon="bell" title={t.ntEmptyTitle} message={t.ntEmptySub} />;
    }

    return (
      <>
        {unreadCount > 0 ? (
          <View style={[styles.topActions, { marginBottom: space.sm, gap: space.sm }]}>
            <Badge label={t.ntUnreadCount.replace('{n}', String(unreadCount))} tone="accent" />
            <Button
              label={t.ntMarkAllRead}
              icon="check"
              variant="quiet"
              size="sm"
              loading={busyAll}
              onPress={handleMarkAll}
            />
          </View>
        ) : null}

        <ScrollView
          style={styles.listScroll}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                setReloadKey((k) => k + 1);
              }}
              tintColor={colors.ink}
              colors={[colors.ink]}
            />
          }
        >
          <View style={{ gap: space.lg, paddingBottom: space.md }}>
            {groups.map((group) => (
              <View key={group.key}>
                {group.label ? (
                  <Text variant="label" tone="muted" style={{ marginBottom: space.xs }}>
                    {group.label}
                  </Text>
                ) : null}
                <View>
                  {group.items.map((item, idx) => {
                    const unread = !item.isRead;
                    return (
                      <View key={item.id}>
                        {idx > 0 ? <Divider /> : null}
                        <ListRow
                          leading={
                            <View
                              style={[
                                styles.iconCircle,
                                {
                                  backgroundColor: unread ? colors.accentTint : colors.paper,
                                  borderRadius: radii.pill,
                                },
                              ]}
                            >
                              <Icon
                                name={iconFor(item.type)}
                                size={18}
                                color={unread ? colors.ink : colors.muted}
                              />
                              {unread ? (
                                <View
                                  style={[
                                    styles.unreadDot,
                                    { backgroundColor: colors.accent, borderColor: colors.surface },
                                  ]}
                                />
                              ) : null}
                            </View>
                          }
                          title={stripLeadingEmoji(item.title)}
                          subtitle={item.body}
                          trailing={
                            <Text variant="small" tone="muted">
                              {relativeTime(item.createdAt)}
                            </Text>
                          }
                          showChevron={Boolean(item.linkId)}
                          onPress={() => handlePress(item)}
                        />
                      </View>
                    );
                  })}
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      </>
    );
  };

  return (
    <Sheet visible={visible} onClose={onClose} title={t.ntTitle}>
      {renderBody()}
    </Sheet>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  skeletonRow: { flexDirection: 'row', alignItems: 'center' },
  topActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' },
  listScroll: { maxHeight: 520 },
  iconCircle: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  unreadDot: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 9,
    height: 9,
    borderRadius: 5,
    borderWidth: 1.5,
  },
});
