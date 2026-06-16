import { Select, message } from 'antd';
import { GlobalOutlined } from '@ant-design/icons';
import { getLang, setLang } from '../../i18n';
import { useState } from 'react';

export default function LanguageSwitcher() {
  const [lang, setLangState] = useState(getLang());

  const handleChange = (val) => {
    setLangState(val);
    setLang(val);
    message.success({ en: 'Language changed', ms: 'Bahasa ditukar', zh: '语言已切换', ta: 'மொழி மாற்றப்பட்டது' }[val] || 'Language changed');
    window.location.reload();
  };

  return (
    <Select
      value={lang}
      onChange={handleChange}
      options={[
        { label: 'English', value: 'en' },
        { label: 'Bahasa Melayu', value: 'ms' },
        { label: '中文', value: 'zh' },
        { label: 'தமிழ்', value: 'ta' },
      ]}
      style={{ width: 130 }}
      suffixIcon={<GlobalOutlined />}
    />
  );
}
