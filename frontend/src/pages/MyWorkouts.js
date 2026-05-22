import React, { useState, useEffect } from 'react';
import { Table, Button, Card, Spinner, Alert, Modal, Form, Row, Col } from 'react-bootstrap';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

function MyWorkouts() {
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedWorkout, setSelectedWorkout] = useState(null);
  const [editForm, setEditForm] = useState({});

  useEffect(() => {
    fetchWorkouts();
  }, []);

  const fetchWorkouts = async () => {
    try {
      const response = await axios.get(`${API_URL}/workouts`);
      setWorkouts(response.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to load workouts. Make sure backend is running.');
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`${API_URL}/workouts/${selectedWorkout._id}`);
      setShowDeleteModal(false);
      fetchWorkouts();
    } catch (err) {
      alert('Failed to delete workout');
    }
  };

  const handleEdit = (workout) => {
    setSelectedWorkout(workout);
    setEditForm({
      exercise: workout.exercise,
      sets: workout.sets,
      reps: workout.reps,
      weight: workout.weight,
      date: new Date(workout.date).toISOString().split('T')[0],
      notes: workout.notes || ''
    });
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API_URL}/workouts/${selectedWorkout._id}`, editForm);
      setShowEditModal(false);
      fetchWorkouts();
    } catch (err) {
      alert('Failed to update workout');
    }
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({
      ...prev,
      [name]: name === 'sets' || name === 'reps' || name === 'weight' ? Number(value) : value
    }));
  };

  if (loading) {
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading your workouts...</p>
      </div>
    );
  }

  if (error) {
    return <Alert variant="danger">{error}</Alert>;
  }

  return (
    <div>
      <h1 className="mb-4"> My Workouts</h1>
      
      {workouts.length === 0 ? (
        <Card className="text-center">
          <Card.Body>
            <Card.Title>No workouts logged yet! 🏋️‍♂️</Card.Title>
            <Card.Text>
              Start tracking your fitness journey by logging your first workout.
            </Card.Text>
            <Button href="/log-workout" variant="primary">
              Log Your First Workout 
            </Button>
          </Card.Body>
        </Card>
      ) : (
        <>
          <div className="table-responsive">
            <Table striped bordered hover className="align-middle">
              <thead className="table-dark">
                <tr>
                  <th>Date</th>
                  <th>Exercise</th>
                  <th>Sets</th>
                  <th>Reps</th>
                  <th>Weight</th>
                  <th>Volume</th>
                  <th>Notes</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {workouts.map(workout => (
                  <tr key={workout._id}>
                    <td>{new Date(workout.date).toLocaleDateString()}</td>
                    <td><strong>{workout.exercise}</strong></td>
                    <td>{workout.sets}</td>
                    <td>{workout.reps}</td>
                    <td>{workout.weight} lbs</td>
                    <td>{workout.sets * workout.reps * (workout.weight || 0).toLocaleString()} lbs</td>
                    <td>{workout.notes || '-'}</td>
                    <td>
                      <Button 
                        variant="warning" 
                        size="sm" 
                        className="me-2"
                        onClick={() => handleEdit(workout)}
                      >
                         Edit
                      </Button>
                      <Button 
                        variant="danger" 
                        size="sm"
                        onClick={() => {
                          setSelectedWorkout(workout);
                          setShowDeleteModal(true);
                        }}
                      >
                         Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
          
          {/* Summary Statistics */}
          <Card className="mt-4">
            <Card.Body>
              <Card.Title> Summary Statistics</Card.Title>
              <Row>
                <Col md={3}>
                  <p><strong>Total Workouts:</strong> {workouts.length}</p>
                </Col>
                <Col md={3}>
                  <p><strong>Total Volume:</strong> {workouts.reduce((sum, w) => sum + (w.sets * w.reps * (w.weight || 0)), 0).toLocaleString()} lbs</p>
                </Col>
                <Col md={3}>
                  <p><strong>Most Frequent:</strong> {getMostFrequentExercise(workouts)}</p>
                </Col>
                <Col md={3}>
                  <p><strong>Avg Sets/Workout:</strong> {(workouts.reduce((sum, w) => sum + w.sets, 0) / workouts.length).toFixed(1)}</p>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </>
      )}
      
      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Delete Workout</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete this workout?
          {selectedWorkout && (
            <div className="mt-2 p-2 bg-light rounded">
              <strong>{selectedWorkout.exercise}</strong><br />
              {selectedWorkout.sets} sets × {selectedWorkout.reps} reps @ {selectedWorkout.weight} lbs
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Delete Permanently
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Edit Workout Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>✏️ Edit Workout</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleEditSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Exercise</Form.Label>
              <Form.Control
                type="text"
                name="exercise"
                value={editForm.exercise}
                onChange={handleEditChange}
                required
              />
            </Form.Group>
            
            <Row>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Sets</Form.Label>
                  <Form.Control
                    type="number"
                    name="sets"
                    value={editForm.sets}
                    onChange={handleEditChange}
                    required
                    min="1"
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Reps</Form.Label>
                  <Form.Control
                    type="number"
                    name="reps"
                    value={editForm.reps}
                    onChange={handleEditChange}
                    required
                    min="1"
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Weight (lbs)</Form.Label>
                  <Form.Control
                    type="number"
                    name="weight"
                    value={editForm.weight}
                    onChange={handleEditChange}
                    min="0"
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <Form.Group className="mb-3">
              <Form.Label>Date</Form.Label>
              <Form.Control
                type="date"
                name="date"
                value={editForm.date}
                onChange={handleEditChange}
                required
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Notes</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="notes"
                value={editForm.notes}
                onChange={handleEditChange}
                placeholder="Any additional notes about this workout..."
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowEditModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Save Changes
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
}

function getMostFrequentExercise(workouts) {
  const counts = {};
  workouts.forEach(w => {
    counts[w.exercise] = (counts[w.exercise] || 0) + 1;
  });
  let maxExercise = '';
  let maxCount = 0;
  for (const [exercise, count] of Object.entries(counts)) {
    if (count > maxCount) {
      maxCount = count;
      maxExercise = exercise;
    }
  }
  return maxExercise || 'N/A';
}

export default MyWorkouts;