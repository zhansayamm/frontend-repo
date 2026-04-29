import { Button, Card, Flex, InputNumber, Select, Space, Switch, Table, Tag, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useEffect, useMemo, useState } from "react";

import { listAllBookings } from "../../features/bookings/api/bookingApi";
import { useAsync } from "../../shared/hooks/useAsync";
import { dayjs } from "../../shared/utils/dayjs";
import { Page } from "../../shared/ui/Page";
import type { Booking } from "../../shared/types/domain";

export function AdminBookingsPage() {
  const bookings = useAsync(listAllBookings);
  const [upcoming, setUpcoming] = useState(false);
  const [status, setStatus] = useState<"booked" | "queued" | "all">("all");
  const [professorId, setProfessorId] = useState<number | null>(null);
  const [studentId, setStudentId] = useState<number | null>(null);

  useEffect(() => {
    bookings.run({ limit: 500, upcoming });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [upcoming]);

  const filtered = useMemo(() => {
    const items = bookings.state.value ?? [];
    return items.filter((b) => {
      if (status !== "all" && b.status !== status) return false;
      if (professorId !== null && b.slot.professor_id !== professorId) return false;
      if (studentId !== null && b.student_id !== studentId) return false;
      return true;
    });
  }, [bookings.state.value, professorId, status, studentId]);

  const columns: ColumnsType<Booking> = [
    { title: "ID", dataIndex: "id", width: 80 },
    { title: "Student", dataIndex: "student_id" },
    { title: "Professor", dataIndex: ["slot", "professor_id"] },
    {
      title: "When",
      key: "when",
      render: (_, b) =>
        `${dayjs(b.slot.start_time).format("YYYY-MM-DD HH:mm")} – ${dayjs(b.slot.end_time).format("HH:mm")}`,
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (s) => (s === "booked" ? <Tag color="green">Booked</Tag> : <Tag color="blue">Queued</Tag>),
    },
  ];

  return (
    <Page>
      <Flex align="center" justify="space-between" wrap gap={12} style={{ marginBottom: 12 }}>
        <Typography.Title level={2} style={{ margin: 0 }}>
          Bookings
        </Typography.Title>
        <Space>
          <Space>
            <Typography.Text type="secondary">Upcoming</Typography.Text>
            <Switch checked={upcoming} onChange={setUpcoming} />
          </Space>
          <Select
            value={status}
            style={{ width: 140 }}
            options={[
              { label: "All statuses", value: "all" },
              { label: "Booked", value: "booked" },
              { label: "Queued", value: "queued" },
            ]}
            onChange={setStatus}
          />
          <InputNumber
            placeholder="Professor ID"
            min={1}
            value={professorId ?? undefined}
            onChange={(v) => setProfessorId(typeof v === "number" ? v : null)}
          />
          <InputNumber
            placeholder="Student ID"
            min={1}
            value={studentId ?? undefined}
            onChange={(v) => setStudentId(typeof v === "number" ? v : null)}
          />
          <Button loading={bookings.state.loading} onClick={() => bookings.run({ limit: 500, upcoming })}>
            Refresh
          </Button>
        </Space>
      </Flex>
      <Card>
        <Table
          rowKey="id"
          columns={columns}
          dataSource={filtered}
          loading={bookings.state.loading}
          pagination={{ pageSize: 20 }}
          locale={{ emptyText: "No bookings match your filters." }}
        />
      </Card>
    </Page>
  );
}

