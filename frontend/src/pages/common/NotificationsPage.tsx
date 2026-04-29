import { Button, Card, Flex, List, Space, Tag, Typography } from "antd";
import { useEffect } from "react";

import { useNotificationsStore } from "../../features/notifications/store/useNotificationsStore";
import { Page } from "../../shared/ui/Page";
import { dayjs } from "../../shared/utils/dayjs";

export function NotificationsPage() {
  const items = useNotificationsStore((s) => s.items);
  const unreadCount = useNotificationsStore((s) => s.unreadCount);
  const loading = useNotificationsStore((s) => s.loading);
  const fetch = useNotificationsStore((s) => s.fetch);
  const markRead = useNotificationsStore((s) => s.markRead);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return (
    <Page>
      <Flex align="center" justify="space-between" wrap gap={12} style={{ marginBottom: 12 }}>
        <Typography.Title level={2} style={{ margin: 0 }}>
          Notifications
        </Typography.Title>
        <Space>
          <Tag color={unreadCount > 0 ? "blue" : "default"}>Unread: {unreadCount}</Tag>
          <Button loading={loading} onClick={() => fetch()}>
            Refresh
          </Button>
        </Space>
      </Flex>

      <Card>
        <List
          dataSource={items}
          loading={loading}
          locale={{ emptyText: "No notifications yet." }}
          renderItem={(n) => (
            <List.Item
              actions={[
                n.is_read ? (
                  <Tag>Read</Tag>
                ) : (
                  <Button type="link" onClick={() => markRead(n.id)}>
                    Mark read
                  </Button>
                ),
              ]}
            >
              <List.Item.Meta
                title={
                  <Space>
                    <Typography.Text strong={!n.is_read}>{n.message}</Typography.Text>
                    {!n.is_read && <Tag color="blue">New</Tag>}
                  </Space>
                }
                description={dayjs(n.created_at).format("YYYY-MM-DD HH:mm")}
              />
            </List.Item>
          )}
        />
      </Card>
    </Page>
  );
}

