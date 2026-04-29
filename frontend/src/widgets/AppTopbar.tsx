import { Layout, Space, Tag, Typography } from "antd";
import { useMemo } from "react";

import { useAuthStore } from "../features/auth/store/useAuthStore";
import { NotificationsDropdown } from "./notifications/NotificationsDropdown";

export function AppTopbar() {
  const role = useAuthStore((s) => s.user?.role);
  const email = useAuthStore((s) => s.user?.email);
  const label = useMemo(() => {
    if (role === "admin") return "Admin";
    if (role === "professor") return "Professor";
    if (role === "student") return "Student";
    return "User";
  }, [role]);

  return (
    <Layout.Header
      style={{
        background: "#fff",
        padding: "0 18px",
        borderBottom: "1px solid rgba(5,5,5,0.06)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <Typography.Text strong>Booking Time</Typography.Text>
      <Space>
        <Typography.Text type="secondary">{email}</Typography.Text>
        <Tag color="blue">{label}</Tag>
        <NotificationsDropdown />
      </Space>
    </Layout.Header>
  );
}

