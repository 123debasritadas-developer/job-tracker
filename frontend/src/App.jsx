import React, { useState, useEffect } from 'react';

const API_URL = 'http://localhost:5000/applications';

export default function App() {
  const [applications, setApplications] = useState([]);
  const [editingId, setEditingId] = useState(null);

  // Form input state using useState only
  const [formData, setFormData] = useState({
    company: '',
    position: '',
    status: 'Applied',
    appliedDate: new Date().toISOString().split('T')[0]
  });

  // Fetch all applications on initial component load
  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      setApplications(data);
    } catch (error) {
      console.error('Error fetching applications:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (editingId) {
      // PUT request to update
      try {
        const response = await fetch(`${API_URL}/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        const updated = await response.json();

        if (response.ok) {
          setApplications((prev) =>
            prev.map((app) => (app._id === editingId ? updated : app))
          );
          resetForm();
        }
      } catch (error) {
        console.error('Error updating application:', error);
      }
    } else {
      // POST request to create
      try {
        const response = await fetch(API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        const created = await response.json();

        if (response.ok) {
          setApplications((prev) => [created, ...prev]);
          resetForm();
        }
      } catch (error) {
        console.error('Error creating application:', error);
      }
    }
  };

  const handleDelete = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (response.ok) {
        setApplications((prev) => prev.filter((app) => app._id !== id));
      }
    } catch (error) {
      console.error('Error deleting application:', error);
    }
  };

  const handleEditClick = (app) => {
    setEditingId(app._id);
    setFormData({
      company: app.company,
      position: app.position,
      status: app.status,
      appliedDate: app.appliedDate ? app.appliedDate.split('T')[0] : ''
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({
      company: '',
      position: '',
      status: 'Applied',
      appliedDate: new Date().toISOString().split('T')[0]
    });
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1>💼 Job Application Tracker</h1>
      </header>

      <div style={styles.content}>
        {/* Application Form */}
        <section style={styles.card}>
          <h2>{editingId ? '✏️ Edit Application' : '➕ Add Application'}</h2>
          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.field}>
              <label>Company *</label>
              <input
                type="text"
                name="company"
                value={formData.company}
                onChange={handleInputChange}
                required
                style={styles.input}
                placeholder="e.g. Google"
              />
            </div>

            <div style={styles.field}>
              <label>Position *</label>
              <input
                type="text"
                name="position"
                value={formData.position}
                onChange={handleInputChange}
                required
                style={styles.input}
                placeholder="e.g. Frontend Engineer"
              />
            </div>

            <div style={styles.field}>
              <label>Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                style={styles.input}
              >
                <option value="Applied">Applied</option>
                <option value="Interviewing">Interviewing</option>
                <option value="Offered">Offered</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            <div style={styles.field}>
              <label>Applied Date *</label>
              <input
                type="date"
                name="appliedDate"
                value={formData.appliedDate}
                onChange={handleInputChange}
                required
                style={styles.input}
              />
            </div>

            <div style={styles.buttonGroup}>
              <button type="submit" style={styles.submitBtn}>
                {editingId ? 'Update' : 'Add'}
              </button>
              {editingId && (
                <button type="button" onClick={resetForm} style={styles.cancelBtn}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Application List */}
        <section style={styles.card}>
          <h2>📋 Applied Jobs ({applications.length})</h2>
          {applications.length === 0 ? (
            <p style={{ color: '#666' }}>No applications recorded yet.</p>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Company</th>
                  <th style={styles.th}>Position</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Applied Date</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app._id}>
                    <td style={styles.td}><strong>{app.company}</strong></td>
                    <td style={styles.td}>{app.position}</td>
                    <td style={styles.td}>
                      <span style={{ ...styles.badge, ...styles[app.status.toLowerCase()] }}>
                        {app.status}
                      </span>
                    </td>
                    <td style={styles.td}>
                      {new Date(app.appliedDate).toLocaleDateString('en-GB')}
                    </td>
                    <td style={styles.td}>
                      <button
                        onClick={() => handleEditClick(app)}
                        style={styles.actionBtn}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(app._id)}
                        style={{ ...styles.actionBtn, backgroundColor: '#e53e3e', color: '#fff' }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </div>
  );
}

const styles = {
  container: { fontFamily: 'Segoe UI, sans-serif', backgroundColor: '#f4f6f8', minHeight: '100vh', padding: '20px' },
  header: { textAlign: 'center', marginBottom: '24px', color: '#1a202c' },
  content: { display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '20px', maxWidth: '1100px', margin: '0 auto' },
  card: { backgroundColor: '#ffffff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  form: { display: 'flex', flexDirection: 'column', gap: '12px' },
  field: { display: 'flex', flexDirection: 'column', gap: '4px' },
  input: { padding: '8px 12px', borderRadius: '4px', border: '1px solid #ccc', fontSize: '14px' },
  buttonGroup: { display: 'flex', gap: '8px', marginTop: '10px' },
  submitBtn: { padding: '10px', backgroundColor: '#3182ce', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', flex: 1 },
  cancelBtn: { padding: '10px', backgroundColor: '#718096', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' },
  table: { width: '100%', borderCollapse: 'collapse', marginTop: '10px' },
  th: { textAlign: 'left', borderBottom: '2px solid #e2e8f0', padding: '8px', fontSize: '14px' },
  td: { borderBottom: '1px solid #edf2f7', padding: '8px', fontSize: '14px' },
  actionBtn: { padding: '4px 8px', marginRight: '6px', borderRadius: '4px', border: '1px solid #ccc', cursor: 'pointer' },
  badge: { padding: '4px 8px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' },
  applied: { backgroundColor: '#ebf8ff', color: '#2b6cb0' },
  interviewing: { backgroundColor: '#fefcbf', color: '#744210' },
  offered: { backgroundColor: '#c6f6d5', color: '#22543d' },
  rejected: { backgroundColor: '#fed7d7', color: '#742a2a' }
};