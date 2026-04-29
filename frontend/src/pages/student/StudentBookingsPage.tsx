import { Button, Card, Flex, Space, Table, Tag, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useEffect } from "react";

import { cancelBooking, listMyBookings } from "../../features/bookings/api/bookingApi";
import { useAsync } from "../../shared/hooks/useAsync";
import { dayjs } from "../../shared/utils/dayjs";
import { Page } from "../../shared/ui/Page";
import type { Booking } from "../../shared/types/domain";

export function StudentBookingsPage() {
  const bookings = useAsync(listMyBookings);
  const cancel = useAsync(cancelBooking);

  useEffect(() => {
    bookings.run({ limit: 50, upcoming: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const columns: ColumnsType<Booking> = [
    {
      title: "When",
      key: "when",
      render: (_, b) =>
        `${dayjs(b.slot.start_time).format("YYYY-MM-DD HH:mm")} – ${dayjs(b.slot.end_time).format("HH:mm")}`,
    },
    { title: "Professor", dataIndex: ["slot", "professor_id"] },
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
    {
      title: "",
      key: "actions",
      width: 170,
      render: (_, row) => (
        <Button
          danger
          disabled={cancel.state.loading}
          onClick={async () => {
            await cancel.run(row.id);
            await bookings.run({ limit: 50, upcoming: false });
          }}
        >
          Cancel
        </Button>
      ),
    },
  ];

  return (
    <Page>
      <Flex align="center" justify="space-between" wrap gap={12} style={{ marginBottom: 12 }}>
        <Typography.Title level={2} style={{ margin: 0 }}>
          My bookings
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
          locale={{ emptyText: "No bookings yet. Book a slot to see it here." }}
        />
      </Card>
    </Page>
  );
}

