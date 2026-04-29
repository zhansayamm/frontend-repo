import { Button, Card, Flex, InputNumber, Space, Switch, Table, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useEffect, useMemo, useState } from "react";

import { listAllReservations } from "../../features/reservations/api/reservationApi";
import { useAsync } from "../../shared/hooks/useAsync";
import { dayjs } from "../../shared/utils/dayjs";
import { Page } from "../../shared/ui/Page";
import type { Reservation } from "../../shared/types/domain";

export function AdminReservationsPage() {
  const reservations = useAsync(listAllReservations);
  const [upcoming, setUpcoming] = useState(false);
  const [classroomId, setClassroomId] = useState<number | null>(null);
  const [userId, setUserId] = useState<number | null>(null);

  useEffect(() => {
    reservations.run({ limit: 500, upcoming, classroom_id: classroomId ?? undefined, user_id: userId ?? undefined });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classroomId, upcoming, userId]);

  const filtered = useMemo(() => {
    const items = reservations.state.value ?? [];
    return items.filter((r) => {
      if (classroomId !== null && r.classroom_id !== classroomId) return false;
      if (userId !== null && r.user_id !== userId) return false;
      return true;
    });
  }, [classroomId, reservations.state.value, userId]);

  const columns: ColumnsType<Reservation> = [
    { title: "ID", dataIndex: "id", width: 80 },
    { title: "Classroom", dataIndex: "classroom_name" },
    { title: "User", dataIndex: "user_id" },
    {
      title: "When",
      key: "when",
      render: (_, r) => `${dayjs(r.start_time).format("YYYY-MM-DD HH:mm")} – ${dayjs(r.end_time).format("HH:mm")}`,
    },
    { title: "Created", dataIndex: "created_at", render: (v) => dayjs(v).fromNow() },
  ];

  return (
    <Page>
      <Flex align="center" justify="space-between" wrap gap={12} style={{ marginBottom: 12 }}>
        <Typography.Title level={2} style={{ margin: 0 }}>
          Reservations
        </Typography.Title>
        <Space>
          <Space>
            <Typography.Text type="secondary">Upcoming</Typography.Text>
            <Switch checked={upcoming} onChange={setUpcoming} />
          </Space>
          <InputNumber
            placeholder="Classroom ID"
            min={1}
            value={classroomId ?? undefined}
            onChange={(v) => setClassroomId(typeof v === "number" ? v : null)}
          />
          <InputNumber
            placeholder="User ID"
            min={1}
            value={userId ?? undefined}
            onChange={(v) => setUserId(typeof v === "number" ? v : null)}
          />
          <Button
            loading={reservations.state.loading}
            onClick={() =>
              reservations.run({
                limit: 500,
                upcoming,
                classroom_id: classroomId ?? undefined,
                user_id: userId ?? undefined,
              })
            }
          >
            Refresh
          </Button>
        </Space>
      </Flex>
      <Card>
        <Table
          rowKey="id"
          columns={columns}
          dataSource={filtered}
          loading={reservations.state.loading}
          pagination={{ pageSize: 20 }}
          locale={{ emptyText: "No reservations match your filters." }}
        />
      </Card>
    </Page>
  );
}

