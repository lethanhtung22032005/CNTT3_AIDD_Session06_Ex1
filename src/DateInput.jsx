import {useEffect, useRef, useState} from 'react';
import {formatDateVi, parseDateVi} from './dateUtils.js';

const INVALID_DATE_MSG = 'Ngày không hợp lệ, vui lòng nhập đúng định dạng dd/mm/yyyy';

export default function DateInput({
  value,
  onChange,
  onInvalid,
  hasError = false,
  prefix,
  className = '',
  ariaLabel = 'Chọn ngày',
}) {
  const [text, setText] = useState(formatDateVi(value));
  const pickerRef = useRef(null);

  useEffect(() => {
    if (value && parseDateVi(text) !== value) {
      setText(formatDateVi(value));
    }
  }, [value]);

  const handleTextChange = (event) => {
    const next = event.target.value;
    setText(next);
    const parsed = parseDateVi(next);
    if (parsed) {
      onChange(parsed);
      if (onInvalid) onInvalid('');
    } else if (onInvalid) {
      onInvalid(INVALID_DATE_MSG);
    }
  };

  const handleBlur = () => {
    const parsed = parseDateVi(text);
    if (parsed) {
      if (parsed !== value) onChange(parsed);
      setText(formatDateVi(parsed));
      if (onInvalid) onInvalid('');
    } else if (onInvalid) {
      onInvalid(INVALID_DATE_MSG);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key !== 'Enter') return;
    const parsed = parseDateVi(text);
    if (parsed) {
      setText(formatDateVi(parsed));
      if (parsed !== value) onChange(parsed);
      if (onInvalid) onInvalid('');
    } else if (onInvalid) {
      onInvalid(INVALID_DATE_MSG);
    }
  };

  const openPicker = () => {
    const el = pickerRef.current;
    if (!el) return;
    if (typeof el.showPicker === 'function') {
      el.showPicker();
    } else {
      el.focus();
      el.click();
    }
  };

  return (
    <div className={`date-input-wrap ${hasError ? 'is-invalid' : ''} ${className}`.trim()}>
      {prefix ? <span className="date-input-prefix">{prefix}</span> : null}
      <input
        type="text"
        inputMode="numeric"
        placeholder="dd/mm/yyyy"
        aria-label={ariaLabel}
        aria-invalid={hasError}
        className="date-input-text"
        value={text}
        onChange={handleTextChange}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
      />
      <button
        type="button"
        className="date-picker-btn"
        onClick={openPicker}
        aria-label="Mở lịch chọn ngày"
        title="Chọn ngày"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      </button>
      <input
        ref={pickerRef}
        type="date"
        className="date-input-native"
        value={value}
        onChange={(event) => {
          if (event.target.value) {
            setText(formatDateVi(event.target.value));
            onChange(event.target.value);
            if (onInvalid) onInvalid('');
          }
        }}
        tabIndex={-1}
        aria-hidden="true"
      />
    </div>
  );
}
