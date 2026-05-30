import { useState, useEffect } from 'react';

const CATEGORIES = [
  { id: 'food', label: '🛒 Храна', color: '#f97316' },
  { id: 'transport', label: '🚗 Транспорт', color: '#3b82f6' },
  { id: 'bills', label: '💡 Сметки', color: '#8b5cf6' },
  { id: 'health', label: '💊 Здраве', color: '#ec4899' },
  { id: 'entertainment', label: '🎬 Забавление', color: '#10b981' },
  { id: 'clothing', label: '👕 Дрехи', color: '#f59e0b' },
  { id: 'cafe', label: '☕ Кафе / Ресторант', color: '#84cc16' },
  { id: 'other', label: '📦 Друго', color: '#6b7280' },
];

const MONTH_NAMES = [
  'Януари',
  'Февруари',
  'Март',
  'Април',
  'Май',
  'Юни',
  'Юли',
  'Август',
  'Септември',
  'Октомври',
  'Ноември',
  'Декември',
];

const now = new Date();
const STORAGE_KEY = `budget_${now.getFullYear()}_${now.getMonth()}`;
const SALARY_KEY = `salary_check_${now.getFullYear()}_${now.getMonth()}`;

function fmt(n) {
  return n.toLocaleString('de-DE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}_${d.getMonth()}_${d.getDate()}`;
}

export default function App() {
  const [income, setIncome] = useState(0);
  const [incomeInput, setIncomeInput] = useState('');
  const [extraIncomes, setExtraIncomes] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [category, setCategory] = useState('food');
  const [filterCat, setFilterCat] = useState('all');
  const [view, setView] = useState('dashboard');
  const [editingIncome, setEditingIncome] = useState(false);
  const [showExtraIncome, setShowExtraIncome] = useState(false);
  const [extraAmount, setExtraAmount] = useState('');
  const [extraNote, setExtraNote] = useState('');
  const [flash, setFlash] = useState(false);
  const [showSalaryPrompt, setShowSalaryPrompt] = useState(false);
  const [salaryInput, setSalaryInput] = useState('');

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      if (saved.income) setIncome(saved.income);
      if (saved.incomeInput) setIncomeInput(saved.incomeInput);
      if (saved.expenses) setExpenses(saved.expenses);
      if (saved.extraIncomes) setExtraIncomes(saved.extraIncomes);
    } catch {}

    const day = new Date().getDate();
    if (day >= 14 && day <= 18) {
      try {
        const salaryCheck = JSON.parse(
          localStorage.getItem(SALARY_KEY) || '{}'
        );
        if (!salaryCheck.received && salaryCheck.lastAskedDay !== todayStr()) {
          setShowSalaryPrompt(true);
        }
      } catch {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ income, incomeInput, expenses, extraIncomes })
    );
  }, [income, incomeInput, expenses, extraIncomes]);

  const totalExtra = extraIncomes.reduce((s, e) => s + e.amount, 0);
  const totalIncome = income + totalExtra;
  const totalSpent = expenses.reduce((s, e) => s + e.amount, 0);
  const balance = totalIncome - totalSpent;
  const pct =
    totalIncome > 0 ? Math.min((totalSpent / totalIncome) * 100, 100) : 0;

  function saveIncome() {
    const v = parseFloat(incomeInput.replace(',', '.'));
    if (!isNaN(v) && v >= 0) {
      setIncome(v);
      setEditingIncome(false);
    }
  }

  function handleSalaryYes() {
    const v = parseFloat(salaryInput.replace(',', '.'));
    if (isNaN(v) || v <= 0) return;
    setIncome(v);
    setIncomeInput(salaryInput);
    localStorage.setItem(
      SALARY_KEY,
      JSON.stringify({ received: true, lastAskedDay: todayStr() })
    );
    setShowSalaryPrompt(false);
    setSalaryInput('');
    setFlash(true);
    setTimeout(() => setFlash(false), 600);
  }

  function handleSalaryNo() {
    localStorage.setItem(
      SALARY_KEY,
      JSON.stringify({ received: false, lastAskedDay: todayStr() })
    );
    setShowSalaryPrompt(false);
  }

  function addExtraIncome() {
    const v = parseFloat(extraAmount.replace(',', '.'));
    if (isNaN(v) || v <= 0) return;
    setExtraIncomes((prev) => [
      {
        id: Date.now(),
        amount: v,
        note: extraNote.trim() || 'Допълнителен приход',
        date: new Date().toISOString(),
      },
      ...prev,
    ]);
    setExtraAmount('');
    setExtraNote('');
    setShowExtraIncome(false);
  }

  function addExpense() {
    const v = parseFloat(amount.replace(',', '.'));
    if (isNaN(v) || v <= 0) return;
    setExpenses((prev) => [
      {
        id: Date.now(),
        amount: v,
        note: note.trim() || CATEGORIES.find((c) => c.id === category).label,
        category,
        date: new Date().toISOString(),
      },
      ...prev,
    ]);
    setAmount('');
    setNote('');
    setFlash(true);
    setTimeout(() => setFlash(false), 600);
    setView('dashboard');
  }

  function deleteExpense(id) {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  }

  function deleteExtraIncome(id) {
    setExtraIncomes((prev) => prev.filter((e) => e.id !== id));
  }

  const filtered =
    filterCat === 'all'
      ? expenses
      : expenses.filter((e) => e.category === filterCat);

  const catTotals = CATEGORIES.map((c) => ({
    ...c,
    total: expenses
      .filter((e) => e.category === c.id)
      .reduce((s, e) => s + e.amount, 0),
  }))
    .filter((c) => c.total > 0)
    .sort((a, b) => b.total - a.total);

  const balanceColor =
    balance < 0
      ? '#ef4444'
      : balance < totalIncome * 0.15
      ? '#f59e0b'
      : '#22c55e';

  // Розова тема
  const BG = '#2d0a1e';
  const CARD = '#3d1228';
  const BORDER = '#6b2040';
  const HEADER = 'linear-gradient(135deg, #4a1530 0%, #2d0a1e 100%)';

  return (
    <div
      style={{
        minHeight: '100vh',
        background: BG,
        fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
        color: '#f8e4ef',
        paddingBottom: 80,
      }}
    >
      <div
        style={{
          background: HEADER,
          borderBottom: `1px solid ${BORDER}`,
          padding: '20px 20px 0',
          position: 'sticky',
          top: 0,
          zIndex: 10,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
          }}
        >
          <div>
            <div
              style={{
                fontSize: 11,
                color: '#c47a95',
                letterSpacing: 2,
                textTransform: 'uppercase',
              }}
            >
              {MONTH_NAMES[now.getMonth()]} {now.getFullYear()}
            </div>
            <div style={{ fontSize: 20, fontWeight: 700, color: '#f8e4ef' }}>
              Моят Бюджет
            </div>
          </div>
          <div
            style={{
              background: CARD,
              border: `1px solid ${BORDER}`,
              borderRadius: 12,
              padding: '6px 14px',
              fontSize: 13,
              color: '#e8a0bf',
            }}
          >
            💰 {fmt(totalIncome)} €
            <button
              onClick={() => setEditingIncome(true)}
              style={{
                background: 'none',
                border: 'none',
                color: '#c47a95',
                cursor: 'pointer',
                marginLeft: 6,
                fontSize: 12,
              }}
            >
              ✏️
            </button>
          </div>
        </div>
        <div
          style={{ display: 'flex', gap: 0, borderTop: `1px solid ${BORDER}` }}
        >
          {[
            ['dashboard', '📊 Обзор'],
            ['history', '📋 История'],
            ['add', '+ Разход'],
          ].map(([v, label]) => (
            <button
              key={v}
              onClick={() => setView(v)}
              style={{
                flex: 1,
                padding: '12px 0',
                background: 'none',
                border: 'none',
                borderBottom:
                  view === v ? '2px solid #f97316' : '2px solid transparent',
                color: view === v ? '#f97316' : '#c47a95',
                fontWeight: view === v ? 700 : 400,
                fontSize: 13,
                cursor: 'pointer',
                transition: 'all .2s',
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ padding: '20px 16px', maxWidth: 480, margin: '0 auto' }}>
        {showSalaryPrompt && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,.8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 200,
            }}
          >
            <div
              style={{
                background: CARD,
                borderRadius: 20,
                padding: 28,
                width: 300,
                border: '1px solid #22c55e',
              }}
            >
              <div
                style={{ fontSize: 32, textAlign: 'center', marginBottom: 12 }}
              >
                💰
              </div>
              <div
                style={{
                  fontWeight: 700,
                  fontSize: 17,
                  marginBottom: 8,
                  textAlign: 'center',
                  color: '#f8e4ef',
                }}
              >
                Получи ли заплатата си?
              </div>
              <div
                style={{
                  fontSize: 13,
                  color: '#c47a95',
                  textAlign: 'center',
                  marginBottom: 20,
                }}
              >
                Ако да, въведи сумата и тя ще се добави автоматично.
              </div>
              <input
                value={salaryInput}
                onChange={(e) => setSalaryInput(e.target.value)}
                placeholder="Сума (€)"
                type="text"
                inputMode="decimal"
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  background: BG,
                  border: `1px solid ${BORDER}`,
                  borderRadius: 10,
                  padding: '12px 14px',
                  color: '#f8e4ef',
                  fontSize: 22,
                  fontWeight: 700,
                  outline: 'none',
                  marginBottom: 14,
                  textAlign: 'center',
                }}
              />
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  onClick={handleSalaryNo}
                  style={{
                    flex: 1,
                    padding: '13px 0',
                    borderRadius: 12,
                    background: BG,
                    border: `1px solid ${BORDER}`,
                    color: '#c47a95',
                    cursor: 'pointer',
                    fontSize: 14,
                    fontWeight: 600,
                  }}
                >
                  Още не
                </button>
                <button
                  onClick={handleSalaryYes}
                  disabled={!salaryInput}
                  style={{
                    flex: 1,
                    padding: '13px 0',
                    borderRadius: 12,
                    background: salaryInput ? '#22c55e' : '#6b2040',
                    border: 'none',
                    color: '#fff',
                    cursor: salaryInput ? 'pointer' : 'not-allowed',
                    fontSize: 14,
                    fontWeight: 700,
                  }}
                >
                  Да! ✓
                </button>
              </div>
            </div>
          </div>
        )}

        {editingIncome && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,.7)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 100,
            }}
          >
            <div
              style={{
                background: CARD,
                borderRadius: 20,
                padding: 28,
                width: 300,
                border: `1px solid ${BORDER}`,
              }}
            >
              <div
                style={{
                  fontWeight: 700,
                  fontSize: 17,
                  marginBottom: 16,
                  color: '#f8e4ef',
                }}
              >
                Месечен приход
              </div>
              <input
                autoFocus
                value={incomeInput}
                onChange={(e) => setIncomeInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && saveIncome()}
                placeholder="напр. 2500"
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  background: BG,
                  border: `1px solid ${BORDER}`,
                  borderRadius: 10,
                  padding: '12px 14px',
                  color: '#f8e4ef',
                  fontSize: 18,
                  outline: 'none',
                }}
              />
              <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
                <button
                  onClick={() => setEditingIncome(false)}
                  style={{
                    flex: 1,
                    padding: '11px 0',
                    borderRadius: 10,
                    background: BG,
                    border: `1px solid ${BORDER}`,
                    color: '#c47a95',
                    cursor: 'pointer',
                    fontSize: 14,
                  }}
                >
                  Отказ
                </button>
                <button
                  onClick={saveIncome}
                  style={{
                    flex: 1,
                    padding: '11px 0',
                    borderRadius: 10,
                    background: '#f97316',
                    border: 'none',
                    color: '#fff',
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontSize: 14,
                  }}
                >
                  Запази
                </button>
              </div>
            </div>
          </div>
        )}

        {showExtraIncome && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,.7)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 100,
            }}
          >
            <div
              style={{
                background: CARD,
                borderRadius: 20,
                padding: 28,
                width: 300,
                border: `1px solid ${BORDER}`,
              }}
            >
              <div
                style={{
                  fontWeight: 700,
                  fontSize: 17,
                  marginBottom: 16,
                  color: '#f8e4ef',
                }}
              >
                ➕ Допълнителен приход
              </div>
              <input
                autoFocus
                value={extraAmount}
                onChange={(e) => setExtraAmount(e.target.value)}
                placeholder="Сума (€)"
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  background: BG,
                  border: `1px solid ${BORDER}`,
                  borderRadius: 10,
                  padding: '12px 14px',
                  color: '#f8e4ef',
                  fontSize: 22,
                  fontWeight: 700,
                  outline: 'none',
                  marginBottom: 10,
                }}
              />
              <input
                value={extraNote}
                onChange={(e) => setExtraNote(e.target.value)}
                placeholder="Описание (напр. Бонус, Freelance...)"
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  background: BG,
                  border: `1px solid ${BORDER}`,
                  borderRadius: 10,
                  padding: '12px 14px',
                  color: '#f8e4ef',
                  fontSize: 14,
                  outline: 'none',
                }}
              />
              <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
                <button
                  onClick={() => setShowExtraIncome(false)}
                  style={{
                    flex: 1,
                    padding: '11px 0',
                    borderRadius: 10,
                    background: BG,
                    border: `1px solid ${BORDER}`,
                    color: '#c47a95',
                    cursor: 'pointer',
                    fontSize: 14,
                  }}
                >
                  Отказ
                </button>
                <button
                  onClick={addExtraIncome}
                  style={{
                    flex: 1,
                    padding: '11px 0',
                    borderRadius: 10,
                    background: '#22c55e',
                    border: 'none',
                    color: '#fff',
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontSize: 14,
                  }}
                >
                  Добави
                </button>
              </div>
            </div>
          </div>
        )}

        {view === 'dashboard' && (
          <div>
            <div
              style={{
                background: `linear-gradient(135deg, ${CARD}, #2d0a1e)`,
                borderRadius: 20,
                padding: 24,
                marginBottom: 16,
                border: `1px solid ${BORDER}`,
                boxShadow: flash ? '0 0 0 2px #22c55e' : 'none',
                transition: 'box-shadow .3s',
              }}
            >
              <div
                style={{
                  fontSize: 12,
                  color: '#c47a95',
                  marginBottom: 6,
                  letterSpacing: 1,
                }}
              >
                ОСТАТЪК ЗА МЕСЕЦА
              </div>
              <div
                style={{
                  fontSize: 42,
                  fontWeight: 800,
                  color: balanceColor,
                  lineHeight: 1,
                }}
              >
                {fmt(balance)}{' '}
                <span style={{ fontSize: 18, fontWeight: 400 }}>€</span>
              </div>
              <div
                style={{
                  marginTop: 14,
                  height: 8,
                  background: BORDER,
                  borderRadius: 99,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    borderRadius: 99,
                    width: `${pct}%`,
                    background:
                      pct > 85 ? '#ef4444' : pct > 60 ? '#f59e0b' : '#f97316',
                    transition: 'width .6s ease',
                  }}
                />
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginTop: 6,
                  fontSize: 12,
                  color: '#c47a95',
                }}
              >
                <span>Изразходвано: {fmt(totalSpent)} €</span>
                <span>{pct.toFixed(0)}%</span>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 12,
                marginBottom: 16,
              }}
            >
              {[
                ['Основен приход', fmt(income), '#22c55e'],
                ['Разходи', fmt(totalSpent), '#ef4444'],
                ['Допълнителни', fmt(totalExtra), '#3b82f6'],
                [
                  'Дневно ср.',
                  totalIncome > 0
                    ? fmt(totalSpent / Math.max(now.getDate(), 1))
                    : '—',
                  '#f59e0b',
                ],
              ].map(([label, val, color]) => (
                <div
                  key={label}
                  style={{
                    background: CARD,
                    borderRadius: 14,
                    padding: '14px 16px',
                    border: `1px solid ${BORDER}`,
                  }}
                >
                  <div
                    style={{ fontSize: 11, color: '#c47a95', marginBottom: 4 }}
                  >
                    {label}
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 700, color }}>
                    {val}
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => setShowExtraIncome(true)}
              style={{
                width: '100%',
                padding: '13px',
                borderRadius: 14,
                marginBottom: 16,
                background: '#1a0f15',
                border: '1.5px dashed #22c55e',
                color: '#22c55e',
                fontWeight: 600,
                fontSize: 14,
                cursor: 'pointer',
              }}
            >
              ➕ Добави допълнителен приход
            </button>

            {extraIncomes.length > 0 && (
              <div
                style={{
                  background: CARD,
                  borderRadius: 18,
                  padding: '18px 16px',
                  border: `1px solid ${BORDER}`,
                  marginBottom: 16,
                }}
              >
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    marginBottom: 12,
                    color: '#22c55e',
                  }}
                >
                  Допълнителни приходи
                </div>
                {extraIncomes.map((e) => (
                  <div
                    key={e.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingBottom: 10,
                      marginBottom: 10,
                      borderBottom: `1px solid ${BORDER}`,
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 600,
                          color: '#f8e4ef',
                        }}
                      >
                        {e.note}
                      </div>
                      <div style={{ fontSize: 11, color: '#c47a95' }}>
                        {new Date(e.date).toLocaleDateString('de-DE')}
                      </div>
                    </div>
                    <div
                      style={{ display: 'flex', alignItems: 'center', gap: 10 }}
                    >
                      <span style={{ color: '#22c55e', fontWeight: 700 }}>
                        +{fmt(e.amount)} €
                      </span>
                      <button
                        onClick={() => deleteExtraIncome(e.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#6b2040',
                          cursor: 'pointer',
                          fontSize: 12,
                        }}
                      >
                        🗑
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {catTotals.length > 0 && (
              <div
                style={{
                  background: CARD,
                  borderRadius: 18,
                  padding: '18px 16px',
                  border: `1px solid ${BORDER}`,
                }}
              >
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    marginBottom: 14,
                    color: '#e8a0bf',
                  }}
                >
                  По категория
                </div>
                {catTotals.map((c) => (
                  <div key={c.id} style={{ marginBottom: 12 }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginBottom: 4,
                      }}
                    >
                      <span style={{ fontSize: 13, color: '#f8e4ef' }}>
                        {c.label}
                      </span>
                      <span
                        style={{
                          fontSize: 13,
                          fontWeight: 600,
                          color: c.color,
                        }}
                      >
                        {fmt(c.total)} €
                      </span>
                    </div>
                    <div
                      style={{
                        height: 4,
                        background: BORDER,
                        borderRadius: 99,
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          height: '100%',
                          borderRadius: 99,
                          width: `${
                            totalSpent > 0 ? (c.total / totalSpent) * 100 : 0
                          }%`,
                          background: c.color,
                          transition: 'width .5s',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {expenses.length === 0 && extraIncomes.length === 0 && (
              <div
                style={{
                  textAlign: 'center',
                  padding: '40px 20px',
                  color: '#6b2040',
                  fontSize: 14,
                }}
              >
                <div style={{ fontSize: 40, marginBottom: 12 }}>📭</div>
                Няма добавени записи.
                <br />
                Натисни „+ Разход" за начало.
              </div>
            )}
          </div>
        )}

        {view === 'add' && (
          <div>
            <div
              style={{
                fontWeight: 700,
                fontSize: 18,
                marginBottom: 20,
                color: '#f8e4ef',
              }}
            >
              Нов разход
            </div>
            <div style={{ marginBottom: 16 }}>
              <label
                style={{
                  fontSize: 12,
                  color: '#c47a95',
                  letterSpacing: 1,
                  display: 'block',
                  marginBottom: 8,
                }}
              >
                СУМА (€)
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  background: CARD,
                  border: `1px solid ${BORDER}`,
                  borderRadius: 14,
                  padding: '16px 16px',
                  color: '#f8e4ef',
                  fontSize: 28,
                  fontWeight: 700,
                  outline: 'none',
                }}
              />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label
                style={{
                  fontSize: 12,
                  color: '#c47a95',
                  letterSpacing: 1,
                  display: 'block',
                  marginBottom: 8,
                }}
              >
                КАТЕГОРИЯ
              </label>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 8,
                }}
              >
                {CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setCategory(c.id)}
                    style={{
                      padding: '11px 12px',
                      borderRadius: 12,
                      fontSize: 13,
                      textAlign: 'left',
                      background: category === c.id ? c.color + '22' : CARD,
                      border:
                        category === c.id
                          ? `1.5px solid ${c.color}`
                          : `1px solid ${BORDER}`,
                      color: category === c.id ? c.color : '#e8a0bf',
                      cursor: 'pointer',
                      fontWeight: category === c.id ? 600 : 400,
                      transition: 'all .15s',
                    }}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ marginBottom: 24 }}>
              <label
                style={{
                  fontSize: 12,
                  color: '#c47a95',
                  letterSpacing: 1,
                  display: 'block',
                  marginBottom: 8,
                }}
              >
                БЕЛЕЖКА (по избор)
              </label>
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="напр. Лидл, такси, кино..."
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  background: CARD,
                  border: `1px solid ${BORDER}`,
                  borderRadius: 12,
                  padding: '13px 14px',
                  color: '#f8e4ef',
                  fontSize: 15,
                  outline: 'none',
                }}
              />
            </div>
            <button
              onClick={addExpense}
              disabled={!amount}
              style={{
                width: '100%',
                padding: '16px',
                borderRadius: 16,
                background: amount ? '#f97316' : '#6b2040',
                border: 'none',
                color: '#fff',
                fontWeight: 700,
                fontSize: 16,
                cursor: amount ? 'pointer' : 'not-allowed',
                transition: 'background .2s',
              }}
            >
              Добави разход
            </button>
          </div>
        )}

        {view === 'history' && (
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 16,
              }}
            >
              <div style={{ fontWeight: 700, fontSize: 18, color: '#f8e4ef' }}>
                История
              </div>
              <span style={{ fontSize: 12, color: '#c47a95' }}>
                {expenses.length} записа
              </span>
            </div>
            <div
              style={{
                display: 'flex',
                gap: 8,
                overflowX: 'auto',
                paddingBottom: 4,
                marginBottom: 16,
              }}
            >
              {[{ id: 'all', label: 'Всички' }, ...CATEGORIES].map((c) => (
                <button
                  key={c.id}
                  onClick={() => setFilterCat(c.id)}
                  style={{
                    padding: '7px 14px',
                    borderRadius: 99,
                    fontSize: 12,
                    whiteSpace: 'nowrap',
                    background: filterCat === c.id ? '#f97316' : CARD,
                    border: filterCat === c.id ? 'none' : `1px solid ${BORDER}`,
                    color: filterCat === c.id ? '#fff' : '#e8a0bf',
                    cursor: 'pointer',
                    transition: 'all .15s',
                  }}
                >
                  {c.label || c.id}
                </button>
              ))}
            </div>
            {filtered.length === 0 && (
              <div
                style={{
                  textAlign: 'center',
                  padding: '40px 0',
                  color: '#6b2040',
                }}
              >
                <div style={{ fontSize: 32, marginBottom: 10 }}>🔍</div>
                Няма резултати
              </div>
            )}
            {filtered.map((e) => {
              const cat =
                CATEGORIES.find((c) => c.id === e.category) ||
                CATEGORIES.at(-1);
              const d = new Date(e.date);
              return (
                <div
                  key={e.id}
                  style={{
                    background: CARD,
                    borderRadius: 14,
                    padding: '14px 16px',
                    marginBottom: 10,
                    border: `1px solid ${BORDER}`,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                  }}
                >
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 12,
                      flexShrink: 0,
                      background: cat.color + '22',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 18,
                    }}
                  >
                    {cat.label.split(' ')[0]}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 600,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        color: '#f8e4ef',
                      }}
                    >
                      {e.note}
                    </div>
                    <div
                      style={{ fontSize: 11, color: '#c47a95', marginTop: 2 }}
                    >
                      {d.toLocaleDateString('de-DE')} ·{' '}
                      {d.toLocaleTimeString('de-DE', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div
                      style={{
                        fontSize: 16,
                        fontWeight: 700,
                        color: '#ef4444',
                      }}
                    >
                      -{fmt(e.amount)} €
                    </div>
                    <button
                      onClick={() => deleteExpense(e.id)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#6b2040',
                        cursor: 'pointer',
                        fontSize: 12,
                        marginTop: 2,
                      }}
                    >
                      🗑
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
