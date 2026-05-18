import React, { useState } from 'react';
import { Button, Typography, Table, Modal, Input, Select, Form, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useStore } from '../../store/useStore';

const { Title } = Typography;

const UserManagement: React.FC = () => {
  const { systemUsers, addSystemUser, deleteSystemUser } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  const handleAdd = () => {
    form.validateFields().then((values) => {
      addSystemUser({
        id: `su_${Date.now()}`,
        username: values.username,
        password: values.password,
        role: values.role,
        createdAt: new Date().toISOString().slice(0, 10),
      });
      message.success('用户添加成功');
      setModalOpen(false);
      form.resetFields();
    });
  };

  const columns = [
    { title: '用户名', dataIndex: 'username', key: 'username' },
    { title: '角色', dataIndex: 'role', key: 'role' },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt' },
    {
      title: '操作', key: 'action',
      render: (_: unknown, record: { id: string }) => (
        <Button danger size="small" onClick={() => deleteSystemUser(record.id)}>删除</Button>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>用户管理</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>添加用户</Button>
      </div>
      <Table dataSource={systemUsers} columns={columns} rowKey="id" pagination={false} />

      <Modal title="添加用户" open={modalOpen} onCancel={() => setModalOpen(false)} onOk={handleAdd} okText="添加" cancelText="取消">
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item label="用户名" name="username" rules={[{ required: true, message: '请输入用户名' }]}>
            <Input placeholder="请输入用户名" />
          </Form.Item>
          <Form.Item label="密码" name="password" rules={[{ required: true, message: '请输入密码' }]}>
            <Input.Password placeholder="请输入密码" />
          </Form.Item>
          <Form.Item label="角色" name="role" rules={[{ required: true, message: '请选择角色' }]}>
            <Select placeholder="请选择角色">
              <Select.Option value="管理员">管理员</Select.Option>
              <Select.Option value="操作员">操作员</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default UserManagement;
