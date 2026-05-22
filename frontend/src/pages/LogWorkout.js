import React, { useState } from 'react';
import { Form, Button, Card, Alert, Row, Col } from 'react-bootstrap';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_URL = 'http://localhost:5000/api';

function LogWorkout() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    exercise: '',
    sets: '',
    reps: '',
    weight: '',
    date: new Date().toISOString().split('T')[0],
    notes: ''
  });
  
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const exercises = [
    'Bench Press', 'Squat', 'Deadlift', 'Overhead Press',
    'Pull Ups', 'Push Ups', 'Lunges', 'Leg Press',
    'Barbell Row', 'Dumbbell Curl', 'Triceps Extension',
    'Lat Pulldown', 'Chest Fly', 'Shoulder Raise',
    'Running', 'Cycling', 'Swimming', 'Plank'
  ];

  const validateField = (name, value) => {
    switch(name) {
      case 'exercise':
        if (!value) return 'Exercise is required';
        return '';
      case 'sets':
        if (!value) return 'Sets are required';
        if (value < 1) return 'Sets must be at least 1';
        if (value > 50) return 'Sets cannot exceed 50';
        return '';
      case 'reps':
        if (!value) return 'Reps are required';
        if (value < 1) return 'Reps must be at least 1';
        if (value > 100) return 'Reps cannot exceed 100';
        return '';
      case 'weight':
        if (value === '') return '';
        if (value < 0) return 'Weight cannot be negative';
        if (value > 1000) return 'Weight cannot exceed 1000 lbs';
        return '';
      case 'date':
        if (!value) return 'Date is required';
        const selectedDate = new Date(value);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (selectedDate > today) return 'Date cannot be in the future';
        return '';
      default:
        return '';
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let processedValue = value;
    
    if (name === 'sets' || name === 'reps' || name === 'weight') {
      processedValue = value === '' ? '' : Number(value);
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: processedValue
    }));
    
    const error = validateField(name, processedValue);
    setErrors(prev => ({
      ...prev,
      [name]: error
    }));
    
    if (success) setSuccess('');
  };

  const validateForm = () => {
    const newErrors = {};
    let isValid = true;
    
    Object.keys(formData).forEach(key => {
      if (key !== 'notes') {
        const error = validateField(key, formData[key]);
        if (error) {
          newErrors[key] = error;
          isValid = false;
        }
      }
    });
    
    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setIsSubmitting(true);
    
    if (!validateForm()) {
      setIsSubmitting(false);
      return;
    }
    
    try {
      const response = await axios.post(`${API_URL}/workouts`, formData);
      setSuccess(' Workout logged successfully! 🎉');
      setFormData({
        exercise: '',
        sets: '',
        reps: '',
        weight: '',
        date: new Date().toISOString().split('T')[0],
        notes: ''
      });
      
      setTimeout(() => {
        navigate('/my-workouts');
      }, 2000);
      
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to log workout. Make sure backend is running.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <h1 className="mb-4"> Log New Workout</h1>
      
      <Row>
        <Col lg={8} className="mx-auto">
          <Card>
            <Card.Body>
              {submitError && <Alert variant="danger">{submitError}</Alert>}
              {success && <Alert variant="success">{success}</Alert>}
              
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>Exercise *</Form.Label>
                  <Form.Select
                    name="exercise"
                    value={formData.exercise}
                    onChange={handleChange}
                    isInvalid={!!errors.exercise}
                  >
                    <option value="">Select an exercise</option>
                    {exercises.map(ex => (
                      <option key={ex} value={ex}>{ex}</option>
                    ))}
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">
                    {errors.exercise}
                  </Form.Control.Feedback>
                </Form.Group>
                
                <Row>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Sets *</Form.Label>
                      <Form.Control
                        type="number"
                        name="sets"
                        value={formData.sets}
                        onChange={handleChange}
                        placeholder="e.g., 3"
                        isInvalid={!!errors.sets}
                      />
                      <Form.Control.Feedback type="invalid">
                        {errors.sets}
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                  
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Reps *</Form.Label>
                      <Form.Control
                        type="number"
                        name="reps"
                        value={formData.reps}
                        onChange={handleChange}
                        placeholder="e.g., 10"
                        isInvalid={!!errors.reps}
                      />
                      <Form.Control.Feedback type="invalid">
                        {errors.reps}
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                  
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Weight (lbs)</Form.Label>
                      <Form.Control
                        type="number"
                        name="weight"
                        value={formData.weight}
                        onChange={handleChange}
                        placeholder="e.g., 135"
                        isInvalid={!!errors.weight}
                      />
                      <Form.Control.Feedback type="invalid">
                        {errors.weight}
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                </Row>
                
                <Form.Group className="mb-3">
                  <Form.Label>Date *</Form.Label>
                  <Form.Control
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    isInvalid={!!errors.date}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.date}
                  </Form.Control.Feedback>
                </Form.Group>
                
                <Form.Group className="mb-3">
                  <Form.Label>Notes (optional)</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    placeholder="How did it feel? Any achievements or struggles?"
                  />
                </Form.Group>
                
                <div className="d-grid gap-2">
                  <Button 
                    variant="primary" 
                    type="submit" 
                    size="lg"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Logging...' : 'Log Workout '}
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default LogWorkout;