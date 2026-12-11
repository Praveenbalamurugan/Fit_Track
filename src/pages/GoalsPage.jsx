import React, { useMemo, useState } from 'react';
import { GOAL_ICONS } from '../data/constants';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency, formatDate, getCurrencyConfig } from '../utils/formatters';
import EmptyState from '../components/common/EmptyState';

export default function GoalsPage() {
  const { state, metrics, addGoal, updateGoal, deleteGoal, contributeToGoal } = useFinance();
  const currency = state.settings.currency;
  const currencyCfg = getCurrencyConfig(currency);

  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [contributeGoal, setContributeGoal] = useState(null);
  const [addAmount, setAddAmount] = useState('');
  const [addError, setAddError] = useState('');

  // Goal Form State
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [savedAmount, setSavedAmount] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [priority, setPriority] = useState('High');
  const [icon, setIcon] = useState(GOAL_ICONS[0].id);
  const [notes, setNotes] = useState('');
  const [formErrors, setFormErrors] = useState({});

  const openCreateModal = () => {
    setEditingGoal(null);
    setTitle('');
    setTargetAmount('');
    setSavedAmount('0');
    setTargetDate('');
    setPriority('Medium');
    setIcon(GOAL_ICONS[0].id);
    setNotes('');
    setFormErrors({});
    setGoalModalOpen(true);
  };

  const openEditModal = (goal) => {
    setEditingGoal(goal);
    setTitle(goal.title);
    setTargetAmount(String(goal.targetAmount));
    setSavedAmount(String(goal.savedAmount));
    setTargetDate(goal.targetDate || '');
    setPriority(goal.priority || 'Medium');
    setIcon(goal.icon || GOAL_ICONS[0].id);
    setNotes(goal.notes || '');
    setFormErrors({});
    setGoalModalOpen(true);
  };

  const handleSaveGoal = (e) => {
    e.preventDefault();
    const errs = {};
    if (!title.trim() || title.trim().length < 2) {
      errs.title = 'Enter a goal name (e.g., Emergency Fund, Buy a Laptop).';
    }
    const targetNum = Number(targetAmount);
    if (!targetAmount || !Number.isFinite(targetNum) || targetNum <= 0) {
      errs.targetAmount = 'Target amount must be greater than zero.';
    }
    const savedNum = Number(savedAmount || 0);
    if (!Number.isFinite(savedNum) || savedNum < 0) {
      errs.savedAmount = 'Saved amount cannot be negative.';
    }
    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const payload = {
      title,
      targetAmount: targetNum,
      savedAmount: savedNum,
      targetDate,
      priority,
      icon,
      notes
    };

    if (editingGoal) {
      updateGoal(editingGoal.id, payload);
    } else {
      addGoal(payload);
    }
    setGoalModalOpen(false);
  };

  const openContribute = (goal) => {
    setContributeGoal(goal);
    setAddAmount('');
    setAddError('');
  };

  const handleContributeSubmit = (e) => {
    e.preventDefault();
    const num = Number(addAmount);
    if (!addAmount || !Number.isFinite(num) || num <= 0) {
      setAddError('Enter a positive contribution amount.');
      return;
    }
    const ok = contributeToGoal(contributeGoal.id, num);
    if (ok) {
      setContributeGoal(null);
    }
  };

  const summary = useMemo(() => {
    const totalTarget = metrics.totalGoalTarget;
    const totalSaved = metrics.totalGoalSaved;
    const totalRemaining = Math.max(0, totalTarget - totalSaved);
    const overallPct = totalTarget > 0 ? Math.min(100, (totalSaved / totalTarget) * 100) : 0;
    const completedCount = state.goals.filter((g) => g.savedAmount >= g.targetAmount).length;
    return { totalTarget, totalSaved, totalRemaining, overallPct, completedCount };
  }, [metrics.totalGoalTarget, metrics.totalGoalSaved, state.goals]);

  return (
    <div className="d-flex flex-column gap-4 anim-fade-up">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h2 className="h4 fw-bold mb-1">Savings Goals</h2>
          <p className="text-body-secondary small mb-0">
            Plan milestones like a Bike, Laptop, Travel Fund, or Emergency Reserve and allocate savings.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-emerald btn-sm rounded-3 px-3 py-2"
          onClick={openCreateModal}
        >
          <i className="bi bi-plus-lg me-2" />
          New Savings Goal
        </button>
      </div>

      {/* Summary Cards */}
      <div className="row g-3">
        <div className="col-sm-6 col-xl-3">
          <div className="ft-card p-3 h-100">
            <span className="text-body-secondary small fw-semibold">Total Goal Target</span>
            <div className="kpi-value font-mono-num mt-2">
              {formatCurrency(summary.totalTarget, currency)}
            </div>
            <small className="text-body-secondary">{state.goals.length} active goals</small>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="ft-card p-3 h-100">
            <span className="text-body-secondary small fw-semibold">Total Saved</span>
            <div className="kpi-value font-mono-num text-emerald mt-2">
              {formatCurrency(summary.totalSaved, currency)}
            </div>
            <small className="text-emerald">{summary.completedCount} completed</small>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="ft-card p-3 h-100">
            <span className="text-body-secondary small fw-semibold">Remaining to Target</span>
            <div className="kpi-value font-mono-num mt-2">
              {formatCurrency(summary.totalRemaining, currency)}
            </div>
            <small className="text-body-secondary">Across open goals</small>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="ft-card p-3 h-100">
            <span className="text-body-secondary small fw-semibold">Overall Completion</span>
            <div className="kpi-value font-mono-num text-emerald mt-2">
              {summary.overallPct.toFixed(1)}%
            </div>
            <div className="ft-progress mt-2" style={{ height: '7px' }}>
              <div
                className="ft-progress-bar"
                style={{ width: `${summary.overallPct}%`, backgroundColor: '#10B981' }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Goals Grid */}
      {state.goals.length === 0 ? (
        <EmptyState
          variant="goals"
          title="No Savings Goals Created"
          description="Set targets for an Emergency Fund, Buy a Bike, Buy a Laptop, or Travel Fund to track your progress."
          actionLabel="Create First Goal"
          onAction={openCreateModal}
        />
      ) : (
        <div className="row g-3">
          {state.goals.map((goal) => {
            const pct =
              goal.targetAmount > 0
                ? Math.min(100, (goal.savedAmount / goal.targetAmount) * 100)
                : 0;
            const remaining = Math.max(0, goal.targetAmount - goal.savedAmount);
            const isCompleted = goal.savedAmount >= goal.targetAmount;

            return (
              <div key={goal.id} className="col-md-6 col-xl-4">
                <div className="ft-card ft-card-hover p-4 h-100 d-flex flex-column justify-content-between">
                  <div>
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <div className="d-flex align-items-center gap-3">
                        <div className="kpi-icon-pill bg-emerald-soft">
                          <i className={`bi ${goal.icon || 'bi-bullseye'}`} />
                        </div>
                        <div>
                          <h5 className="fw-bold mb-0">{goal.title}</h5>
                          <small className="text-body-secondary">
                            {goal.targetDate ? `Target: ${formatDate(goal.targetDate)}` : 'Flexible timeline'}
                          </small>
                        </div>
                      </div>

                      <span
                        className={`badge rounded-pill ${
                          isCompleted
                            ? 'bg-emerald-soft'
                            : goal.priority === 'High'
                              ? 'bg-danger-soft'
                              : 'bg-info-soft'
                        }`}
                      >
                        {isCompleted ? 'Completed' : goal.priority || 'Medium'}
                      </span>
                    </div>

                    {goal.notes && (
                      <p className="text-body-secondary small mb-3">{goal.notes}</p>
                    )}

                    <div className="row g-2 mb-3 p-3 rounded-3 border" style={{ backgroundColor: 'var(--ft-surface-muted)' }}>
                      <div className="col-4">
                        <div className="text-body-secondary" style={{ fontSize: '0.72rem' }}>Goal</div>
                        <div className="fw-bold font-mono-num small">
                          {formatCurrency(goal.targetAmount, currency)}
                        </div>
                      </div>
                      <div className="col-4">
                        <div className="text-body-secondary" style={{ fontSize: '0.72rem' }}>Saved</div>
                        <div className="fw-bold font-mono-num small text-emerald">
                          {formatCurrency(goal.savedAmount, currency)}
                        </div>
                      </div>
                      <div className="col-4">
                        <div className="text-body-secondary" style={{ fontSize: '0.72rem' }}>Remaining</div>
                        <div className="fw-bold font-mono-num small">
                          {formatCurrency(remaining, currency)}
                        </div>
                      </div>
                    </div>

                    <div className="d-flex justify-content-between align-items-center small mb-1">
                      <span className="text-body-secondary fw-semibold">Progress</span>
                      <span className="fw-bold font-mono-num text-emerald">{pct.toFixed(1)}%</span>
                    </div>
                    <div className="ft-progress mb-4">
                      <div
                        className="ft-progress-bar"
                        style={{ width: `${pct}%`, backgroundColor: '#10B981' }}
                      />
                    </div>
                  </div>

                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      className="btn btn-emerald btn-sm flex-grow-1 rounded-3"
                      onClick={() => openContribute(goal)}
                    >
                      <i className="bi bi-plus-circle me-1" />
                      Add Money
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm rounded-3"
                      onClick={() => openEditModal(goal)}
                      title="Edit goal"
                      aria-label={`Edit ${goal.title}`}
                    >
                      <i className="bi bi-pencil" />
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm rounded-3"
                      onClick={() => deleteGoal(goal)}
                      title="Delete goal"
                      aria-label={`Delete ${goal.title}`}
                    >
                      <i className="bi bi-trash" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Goal Modal */}
      {goalModalOpen && (
        <div
          className="ft-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setGoalModalOpen(false)}
        >
          <div className="ft-modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold mb-0">
                  {editingGoal ? 'Edit Savings Goal' : 'Create New Savings Goal'}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={() => setGoalModalOpen(false)}
                />
              </div>

              <form onSubmit={handleSaveGoal} noValidate>
                <div className="mb-3">
                  <label htmlFor="goal-title" className="form-label small fw-semibold">
                    Goal Name
                  </label>
                  <input
                    id="goal-title"
                    type="text"
                    className={`form-control ${formErrors.title ? 'is-invalid' : ''}`}
                    placeholder="e.g., Buy a Bike, Emergency Fund"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    autoFocus
                  />
                  {formErrors.title && <div className="invalid-feedback">{formErrors.title}</div>}
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-sm-6">
                    <label htmlFor="goal-target" className="form-label small fw-semibold">
                      Target Amount ({currencyCfg.code})
                    </label>
                    <div className="input-group">
                      <span className="input-group-text">{currencyCfg.symbol}</span>
                      <input
                        id="goal-target"
                        type="number"
                        min="1"
                        step="any"
                        className={`form-control font-mono-num ${formErrors.targetAmount ? 'is-invalid' : ''}`}
                        value={targetAmount}
                        onChange={(e) => setTargetAmount(e.target.value)}
                      />
                      {formErrors.targetAmount && (
                        <div className="invalid-feedback">{formErrors.targetAmount}</div>
                      )}
                    </div>
                  </div>

                  <div className="col-sm-6">
                    <label htmlFor="goal-saved" className="form-label small fw-semibold">
                      Initial / Saved Amount
                    </label>
                    <div className="input-group">
                      <span className="input-group-text">{currencyCfg.symbol}</span>
                      <input
                        id="goal-saved"
                        type="number"
                        min="0"
                        step="any"
                        className={`form-control font-mono-num ${formErrors.savedAmount ? 'is-invalid' : ''}`}
                        value={savedAmount}
                        onChange={(e) => setSavedAmount(e.target.value)}
                      />
                      {formErrors.savedAmount && (
                        <div className="invalid-feedback">{formErrors.savedAmount}</div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-sm-4">
                    <label htmlFor="goal-icon" className="form-label small fw-semibold">
                      Icon
                    </label>
                    <select
                      id="goal-icon"
                      className="form-select"
                      value={icon}
                      onChange={(e) => setIcon(e.target.value)}
                    >
                      {GOAL_ICONS.map((ic) => (
                        <option key={ic.id} value={ic.id}>
                          {ic.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-sm-4">
                    <label htmlFor="goal-priority" className="form-label small fw-semibold">
                      Priority
                    </label>
                    <select
                      id="goal-priority"
                      className="form-select"
                      value={priority}
                      onChange={(e) => setPriority(e.target.value)}
                    >
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>

                  <div className="col-sm-4">
                    <label htmlFor="goal-date" className="form-label small fw-semibold">
                      Target Date
                    </label>
                    <input
                      id="goal-date"
                      type="date"
                      className="form-control"
                      value={targetDate}
                      onChange={(e) => setTargetDate(e.target.value)}
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label htmlFor="goal-notes" className="form-label small fw-semibold">
                    Notes (Optional)
                  </label>
                  <input
                    id="goal-notes"
                    type="text"
                    className="form-control"
                    placeholder="Motivation or milestone details..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

                <div className="d-flex justify-content-end gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-secondary rounded-3"
                    onClick={() => setGoalModalOpen(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-emerald rounded-3 px-4">
                    {editingGoal ? 'Update Goal' : 'Create Goal'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Add Money Modal */}
      {contributeGoal && (
        <div
          className="ft-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setContributeGoal(null)}
        >
          <div className="ft-modal-dialog" style={{ maxWidth: '420px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-content p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold mb-0">Add Funds to "{contributeGoal.title}"</h5>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={() => setContributeGoal(null)}
                />
              </div>

              <div className="p-3 rounded-3 border mb-3" style={{ backgroundColor: 'var(--ft-surface-muted)' }}>
                <div className="d-flex justify-content-between small">
                  <span className="text-body-secondary">Current Saved:</span>
                  <strong className="font-mono-num text-emerald">
                    {formatCurrency(contributeGoal.savedAmount, currency)}
                  </strong>
                </div>
                <div className="d-flex justify-content-between small mt-1">
                  <span className="text-body-secondary">Remaining Needed:</span>
                  <strong className="font-mono-num">
                    {formatCurrency(
                      Math.max(0, contributeGoal.targetAmount - contributeGoal.savedAmount),
                      currency
                    )}
                  </strong>
                </div>
              </div>

              <form onSubmit={handleContributeSubmit}>
                <label htmlFor="goal-add-amount" className="form-label small fw-semibold">
                  Contribution Amount ({currencyCfg.code})
                </label>
                <div className="input-group mb-2">
                  <span className="input-group-text fw-bold">{currencyCfg.symbol}</span>
                  <input
                    id="goal-add-amount"
                    type="number"
                    min="1"
                    step="any"
                    className={`form-control font-mono-num ${addError ? 'is-invalid' : ''}`}
                    placeholder="Enter amount to add"
                    value={addAmount}
                    onChange={(e) => {
                      setAddAmount(e.target.value);
                      setAddError('');
                    }}
                    autoFocus
                  />
                  {addError && <div className="invalid-feedback">{addError}</div>}
                </div>

                <div className="d-flex flex-wrap gap-2 mb-4">
                  {[1000, 2500, 5000, 10000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className="btn btn-outline-secondary btn-sm rounded-3 font-mono-num"
                      onClick={() => {
                        setAddAmount(String(preset));
                        setAddError('');
                      }}
                    >
                      +{formatCurrency(preset, currency)}
                    </button>
                  ))}
                </div>

                <div className="d-flex justify-content-end gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-secondary rounded-3"
                    onClick={() => setContributeGoal(null)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-emerald rounded-3 px-4">
                    <i className="bi bi-check2-circle me-2" />
                    Add Money
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
