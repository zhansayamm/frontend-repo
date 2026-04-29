import { Button, Card, Flex, Form, Input, InputNumber, Space, Table, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useEffect, useMemo, useState } from "react";

import { createClassroom, deleteClassroom, listClassrooms } from "../../features/classrooms/api/classroomApi";
import { useAsync } from "../../shared/hooks/useAsync";
import { Page } from "../../shared/ui/Page";
import type { Classroom } from "../../shared/types/domain";

type CreateForm = { name: string; capacity?: number | null };

export function AdminClassroomsPage() {
  const classrooms = useAsync(listClassrooms);
  const create = useAsync(createClassroom);
  const remove = useAsync(deleteClassroom);
  const [query, setQuery] = useState("");

  useEffect(() => {
    classrooms.run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const items = classrooms.state.value ?? [];
    if (!q) return items;
    return items.filter((c) => c.name.toLowerCase().includes(q));
  }, [classrooms.state.value, query]);

  const columns: ColumnsType<Classroom> = [
    { title: "ID", dataIndex: "id", width: 80 },
    { title: "Name", dataIndex: "name" },
    { title: "Capacity", dataIndex: "capacity", render: (v) => v ?? "—" },
    {
      title: "",
      key: "actions",
      width: 160,
      render: (_, row) => (
        <Button
          danger
          disabled={remove.state.loading}
          onClick={async () => {
            await remove.run(row.id);
            await classrooms.run();
          }}
        >
          Delete
        </Button>
      ),
    },
  ];

  return (
    <Page>
      <Flex align="center" justify="space-between" wrap gap={12} style={{ marginBottom: 12 }}>
        <Typography.Title level={2} style={{ margin: 0 }}>
          Classrooms
        </Typography.Title>
        <Space>
          <Input placeholder="Search by name" value={query} onChange={(e) => setQuery(e.target.value)} />
          <Button loading={classrooms.state.loading} onClick={() => classrooms.run()}>
            Refresh
          </Button>
        </Space>
      </Flex>

      <Card style={{ marginBottom: 16 }} title="Create classroom">
        <Form<CreateForm>
          layout="inline"
          onFinish={async (values) => {
            await create.run({ name: values.name, capacity: values.capacity ?? null });
            await classrooms.run();
          }}
        >
          <Form.Item name="name" rules={[{ required: true }]} style={{ minWidth: 280 }}>
            <Input placeholder="e.g. Room 101" />
          </Form.Item>
          <Form.Item name="capacity">
            <InputNumber placeholder="Capacity" min={0} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={create.state.loading}>
              Create
            </Button>
          </Form.Item>
        </Form>
      </Card>

      <Card>
        <Table
          rowKey="id"
          columns={columns}
          dataSource={filtered}
          loading={classrooms.state.loading}
          pagination={{ pageSize: 20 }}
          locale={{ emptyText: "No classrooms match your search." }}
        />
      </Card>
    </Page>
  );
}

