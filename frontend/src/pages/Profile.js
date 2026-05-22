import React, { useState, useEffect } from 'react';
import { Form, Button, Card, Alert, Row, Col } from 'react-bootstrap';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

function Profile() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    weightGoal: '',
    workoutsPerWeekGoal: '',
    preferredDuration: ''
  });
  
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitError, setSubmitError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await axios.get(`${API_URL}/user`);
      setFormData({
        name: response.data.name,
        email: response.data.email,
        weightGoal: response.data.weightGoal || '',
        workoutsPerWeekGoal: response.data.workoutsPerWeekGoal || '',
        preferredDuration: response.data.preferredDuration || ''
      });
      setLoading(false);
    } catch (err) {
      setSubmitError('Failed to load profile. Make sure backend is running.');
      setLoading(false);
    }
  };

  const validateField = (name, value) => {
    switch(name) {
      case 'name':
        if (!value) return 'Name is required';
        if (value.length < 2) return 'Name must be at least 2 characters';
        return '';
      case 'email':
        if (!value) return 'Email is required';
        if (!/\S+@\S+\.\S+/.test(value)) return 'Email is invalid';
        return '';
      case 'weightGoal':
        if (value === '') return '';
        if (value < 50) return 'Weight goal must be at least 50 lbs';
        if (value > 500) return 'Weight goal cannot exceed 500 lbs';
        return '';
      case 'workoutsPerWeekGoal':
        if (value === '') return '';
        if (value < 1) return 'Must be at least 1 workout per week';
        if (value > 7) return 'Cannot exceed 7 workouts per week';
        return '';
      case 'preferredDuration':
        if (value === '') return '';
        if (value < 15) return 'Duration must be at least 15 minutes';
        if (value > 180) return 'Duration cannot exceed 180 minutes';
        return '';
      default:
        return '';
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let processedValue = value;
    
    if (name === 'weightGoal' || name === 'workoutsPerWeekGoal' || name === 'preferredDuration') {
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
      const error = validateField(key, formData[key]);
      if (error) {
        newErrors[key] = error;
        isValid = false;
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
      const response = await axios.put(`${API_URL}/user`, formData);
      setSuccess(' Profile updated successfully! ');
      
      setTimeout(() => {
        setSuccess('');
      }, 3000);
      
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <div className="text-center mt-5">Loading profile...</div>;
  }

  return (
    <div>
      <h1 className="mb-4">👤 My Profile</h1>
      
      <Row>
        <Col lg={8} className="mx-auto">
          <Card>
            <Card.Body>
              {submitError && <Alert variant="danger">{submitError}</Alert>}
              {success && <Alert variant="success">{success}</Alert>}
              
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>Name *</Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    isInvalid={!!errors.name}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.name}
                  </Form.Control.Feedback>
                </Form.Group>
                
                <Form.Group className="mb-3">
                  <Form.Label>Email *</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    isInvalid={!!errors.email}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.email}
                  </Form.Control.Feedback>
                </Form.Group>
                
                <Form.Group className="mb-3">
                  <Form.Label>Weight Goal (lbs)</Form.Label>
                  <Form.Control
                    type="number"
                    name="weightGoal"
                    value={formData.weightGoal}
                    onChange={handleChange}
                    placeholder="e.g., 165"
                    isInvalid={!!errors.weightGoal}
                  />
                  <Form.Text className="text-muted">
                    Set a target weight you want to achieve (50-500 lbs)
                  </Form.Text>
                  <Form.Control.Feedback type="invalid">
                    {errors.weightGoal}
                  </Form.Control.Feedback>
                </Form.Group>
                
                <Form.Group className="mb-3">
                  <Form.Label>Weekly Workout Goal</Form.Label>
                  <Form.Control
                    type="number"
                    name="workoutsPerWeekGoal"
                    value={formData.workoutsPerWeekGoal}
                    onChange={handleChange}
                    placeholder="e.g., 4"
                    isInvalid={!!errors.workoutsPerWeekGoal}
                  />
                  <Form.Text className="text-muted">
                    How many workouts do you want to complete per week? (1-7)
                  </Form.Text>
                  <Form.Control.Feedback type="invalid">
                    {errors.workoutsPerWeekGoal}
                  </Form.Control.Feedback>
                </Form.Group>
                
                <Form.Group className="mb-3">
                  <Form.Label>Preferred Workout Duration (minutes)</Form.Label>
                  <Form.Control
                    type="number"
                    name="preferredDuration"
                    value={formData.preferredDuration}
                    onChange={handleChange}
                    placeholder="e.g., 60"
                    isInvalid={!!errors.preferredDuration}
                  />
                  <Form.Text className="text-muted">
                    How long do you typically like to work out? (15-180 minutes)
                  </Form.Text>
                  <Form.Control.Feedback type="invalid">
                    {errors.preferredDuration}
                  </Form.Control.Feedback>
                </Form.Group>
                
                <div className="d-grid gap-2">
                  <Button variant="primary" type="submit" size="lg" disabled={isSubmitting}>
                    {isSubmitting ? 'Saving...' : 'Save Profile '}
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

export default Profile;