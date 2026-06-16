import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Row, Col, Input, Select, Button, Card, Spin, Pagination, Tag, Space } from 'antd';
import { SearchOutlined, FilterOutlined } from '@ant-design/icons';
import BookCard from '../../shared/components/BookCard';
import api from '../../services/api';

export default function BookBrowse() {
  const [books, setBooks] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const navigate = useNavigate();

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    categoryId: '',
    language: '',
    sort: 'recent'
  });

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 20, sort: filters.sort };
      if (filters.search) params.search = filters.search;
      if (filters.categoryId) params.categoryId = filters.categoryId;
      if (filters.language) params.language = filters.language;
      const { data } = await api.get('/books', { params });
      setBooks(data.data);
      setTotal(data.total);
    } finally { setLoading(false); }
  };

  const fetchCategories = async () => {
    const { data } = await api.get('/books/categories');
    setCategories(data);
  };

  useEffect(() => { fetchBooks(); fetchCategories(); }, [page, filters]);

  return (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <Row gutter={[16, 8]} align="middle">
          <Col flex="auto">
            <Input.Search
              placeholder="Search by title, author, or ISBN..."
              defaultValue={filters.search}
              onSearch={(v) => { setFilters(f => ({ ...f, search: v })); setPage(1); }}
              size="large"
            />
          </Col>
          <Col>
            <Select placeholder="Category" allowClear style={{ width: 160 }}
              onChange={(v) => { setFilters(f => ({ ...f, categoryId: v || '' })); setPage(1); }}
              options={categories.map(c => ({ label: c.name, value: c.id }))} />
          </Col>
          <Col>
            <Select placeholder="Language" allowClear style={{ width: 120 }}
              onChange={(v) => { setFilters(f => ({ ...f, language: v || '' })); setPage(1); }}
              options={[{ label: 'English', value: 'en' }, { label: 'Malay', value: 'ms' }, { label: 'Mandarin', value: 'zh' }, { label: 'Tamil', value: 'ta' }]} />
          </Col>
          <Col>
            <Select value={filters.sort} style={{ width: 140 }}
              onChange={(v) => { setFilters(f => ({ ...f, sort: v })); setPage(1); }}
              options={[{ label: 'Title A-Z', value: 'title_asc' }, { label: 'Most Recent', value: 'recent' }, { label: 'Popular', value: 'popular' }]} />
          </Col>
        </Row>
      </Card>

      {loading ? <Spin size="large" style={{ display: 'block', margin: '40px auto' }} /> : (
        <>
          <Row gutter={[16, 16]}>
            {books.map(book => (
              <Col span={6} key={book.id}>
                <BookCard book={book} onClick={() => navigate(`/books/${book.id}`)} />
              </Col>
            ))}
          </Row>
          {books.length === 0 && <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>No books found</div>}
          <div style={{ textAlign: 'center', marginTop: 24 }}>
            <Pagination current={page} total={total} pageSize={20} onChange={setPage} />
          </div>
        </>
      )}
    </div>
  );
}
