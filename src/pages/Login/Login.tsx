import React, { useState } from "react";
import { Form, Input, Button, Checkbox, Card, Typography, message } from "antd";
import { UserOutlined, LockOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useStore } from "../../store/useStore";
import "./Login.css";

const { Title } = Typography;

const Login: React.FC = () => {
  const navigate = useNavigate();
  const {
    login,
    rememberPassword,
    setRememberPassword,
    username: savedU,
    password: savedP,
  } = useStore();
  const [loading, setLoading] = useState(false);

  const onFinish = (values: { username: string; password: string }) => {
    setLoading(true);
    // Simulate login delay
    setTimeout(() => {
      login(values.username, values.password);
      message.success("登录成功");
      navigate("/", { replace: true });
      setLoading(false);
    }, 600);
  };

  return (
    <div className="login-container">
      <div className="login-bg" />
      <Card className="login-card" bordered={false}>
        <div className="login-header">
          <div className="login-logo">
            <span className="logo-icon">🤖</span>
          </div>
          <Title level={3} className="login-title">
            机器人导航系统
          </Title>
          <p className="login-subtitle">欢迎登录系统</p>
        </div>
        <Form
          name="login"
          initialValues={{
            username: savedU,
            password: savedP,
            remember: rememberPassword,
          }}
          onFinish={onFinish}
          size="large"
          className="login-form"
        >
          <Form.Item
            name="username"
            rules={[{ required: true, message: "请输入用户名" }]}
          >
            <Input prefix={<UserOutlined />} placeholder="用户名" />
          </Form.Item>
          <Form.Item
            name="password"
            rules={[{ required: true, message: "请输入密码" }]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="密码" />
          </Form.Item>
          <Form.Item>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Form.Item name="remember" valuePropName="checked" noStyle>
                <Checkbox
                  onChange={(e) => setRememberPassword(e.target.checked)}
                >
                  记住密码
                </Checkbox>
              </Form.Item>
            </div>
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block>
              登 录
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default Login;
