import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, Upload, message, Space, Tag, Popconfirm, DatePicker } from 'antd';
import { PlusOutlined, UploadOutlined } from '@ant-design/icons';
import api from '../../services/api';

export default function BookManagement() {
  const [books, setBooks] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [categories, setCategories] = useState([]);
  const [form] = Form.useForm();

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/books', { params: { page, limit: 20 } });
      setBooks(data.data);
      setTotal(data.total);
    } finally { setLoading(false); }
  };

  const fetchCategories = async () => {
    const { data } = await api.get('/books/categories');
    setCategories(data);
  };

  useEffect(() => { fetchBooks(); fetchCategories(); }, [page]);

  const handleSubmit = async () => {
    const values = await form.validateFields();
    const fd = new FormData();
    Object.entries(values).forEach(([k, v]) => {
      if (v !== undefined && v !== null) {
        if (k === 'publishDate' && v) fd.append(k, v.format('YYYY-MM-DD'));
        else if (k === 'file' && v?.fileList?.[0]?.originFileObj) fd.append('file', v.fileList[0].originFileObj);
        else if (k === 'cover' && v?.fileList?.[0]?.originFileObj) fd.append('cover', v.fileList[0].originFileObj);
        else if (k !== 'file' && k !== 'cover') fd.append(k, v);
      }
    });
    try {
      if (editing) {
        await api.put(`/books/${editing.id}`, fd);
        message.success('Book updated');
      } else {
        await api.post('/books', fd);
        message.success('Book added');
      }
      setModalOpen(false);
      form.resetFields();
      setEditing(null);
      fetchBooks();
    } catch (err) {
      message.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const deleteBook = async (book) => {
    await api.delete(`/books/${book.id}`);
    message.success('Book deleted');
    fetchBooks();
  };

  const columns = [
    { title: 'Title', dataIndex: 'title', ellipsis: true },
    { title: 'Author', dataIndex: 'author' },
    { title: 'ISBN', dataIndex: 'isbn' },
    { title: 'Category', render: (_, r) => r.BookCategory?.name || '-' },
    { title: 'Language', dataIndex: 'language' },
    { title: 'Format', dataIndex: 'format', render: v => <Tag>{v?.toUpperCase()}</Tag> },
    { title: 'Status', dataIndex: 'status', render: v => <Tag color={v === 'active' ? 'green' : 'red'}>{v}</Tag> },
    {
      title: 'Actions', render: (_, r) => (
        <Space>
          <Button size="small" onClick={() => { setEditing(r); form.setFieldsValue({ ...r, publishDate: r.publishDate ? undefined : undefined }); setModalOpen(true); }}>Edit</Button>
          <Popconfirm title="Delete this book?" onConfirm={() => deleteBook(r)}>
            <Button size="small" danger>Delete</Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div>
      <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditing(null); form.resetFields(); setModalOpen(true); }}>
        Add Book
      </Button>
      <Table rowKey="id" columns={columns} dataSource={books} loading={loading} style={{ marginTop: 16 }}
        pagination={{ current: page, total, pageSize: 20, onChange: (p) => setPage(p) }} />
      <Modal title={editing ? 'Edit Book' : 'Add Book'} open={modalOpen} onOk={handleSubmit} onCancel={() => setModalOpen(false)} width={600}>
        <Form form={form} layout="vertical">
          <Form.Item name="title" label="Title" rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="author" label="Author"><Input /></Form.Item>
          <Form.Item name="isbn" label="ISBN"><Input /></Form.Item>
          <Form.Item name="publisher" label="Publisher"><Input /></Form.Item>
          <Form.Item name="publishDate" label="Publish Date"><DatePicker /></Form.Item>
          <Form.Item name="categoryId" label="Category"><Select options={categories.map(c => ({ label: c.name, value: c.id }))} /></Form.Item>
          <Form.Item name="language" label="Language"><Select options={[{ label: 'English', value: 'en' }, { label: 'Malay', value: 'ms' }, { label: 'Mandarin', value: 'zh' }, { label: 'Tamil', value: 'ta' }]} /></Form.Item>
          <Form.Item name="format" label="Format"><Select options={[{ label: 'PDF', value: 'pdf' }, { label: 'EPUB', value: 'epub' }]} /></Form.Item>
          <Form.Item name="file" label="Book File" valuePropName="file"><Upload maxCount={1} beforeUpload={() => false}><Button icon={<UploadOutlined />}>Upload</Button></Upload></Form.Item>
          <Form.Item name="cover" label="Cover Image" valuePropName="file"><Upload maxCount={1} beforeUpload={() => false}><Button icon={<UploadOutlined />}>Upload</Button></Upload></Form.Item>
          <Form.Item name="description" label="Description"><Input.TextArea rows={3} /></Form.Item>
          <Form.Item name="copyrightInfo" label="Copyright Info"><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
