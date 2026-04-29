import { Button, Card, Flex, Space, Table, Tag, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useEffect } from "react";

import { listProfessorBookings } from "../../features/bookings/api/bookingApi";
import { useAsync } from "../../shared/hooks/useAsync";
import { dayjs } from "../../shared/utils/dayjs";
import { Page } from "../../shared/ui/Page";
import type { Booking } from "../../shared/types/domain";

export function ProfessorBookingsPage() {
  const bookings = useAsync(listProfessorBookings);

  useEffect(() => {
    bookings.run({ limit: 50, upcoming: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const columns: ColumnsType<Booking> = [
    { title: "Student", dataIndex: "student_id" },
    {
      title: "When",
      key: "when",
      render: (_, b) =>
        `${dayjs(b.slot.start_time).format("YYYY-MM-DD HH:mm")} – ${dayjs(b.slot.end_time).format("HH:mm")}`,
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (s, row) =>
        s === "booked" ? (
          <Tag color="green">Booked</Tag>
        ) : (
          <Tag color="blue">Queued{row.queue_position ? ` (#${row.queue_position})` : ""}</Tag>
        ),
    },
  ];

  return (
    <Page>
      <Flex align="center" justify="space-between" wrap gap={12} style={{ marginBottom: 12 }}>
        <Typography.Title level={2} style={{ margin: 0 }}>
          Bookings for my slots
        </Typography.Title>
        <Space>
          <Button loading={bookings.state.loading} onClick={() => bookings.run({ limit: 50, upcoming: false })}>
            Refresh
          </Button>
        </Space>
      </Flex>
      <Card>
        <Table
          rowKey="id"
          columns={columns}
          dataSource={bookings.state.value ?? []}
          loading={bookings.state.loading}
          locale={{ emptyText: "No bookings yet for your slots." }}
        />
      </Card>
    </Page>
  );
}

