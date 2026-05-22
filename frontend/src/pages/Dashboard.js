import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Spinner, Alert } from 'react-bootstrap';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import axios from 'axios';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const API_URL = 'http://localhost:5000/api';

function Dashboard() {
  const [workouts, setWorkouts] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [workoutsRes, userRes] = await Promise.all([
        axios.get(`${API_URL}/workouts`),
        axios.get(`${API_URL}/user`)
      ]);
      setWorkouts(workoutsRes.data);
      setUser(userRes.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to load data. Make sure backend is running on port 5000');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading your fitness data...</p>
      </div>
    );
  }

  if (error) {
    return <Alert variant="danger">{error}</Alert>;
  }

  // Calculate statistics
  const totalWorkouts = workouts.length;
  const totalSets = workouts.reduce((sum, w) => sum + w.sets, 0);
  const totalReps = workouts.reduce((sum, w) => sum + w.reps, 0);
  const totalVolume = workouts.reduce((sum, w) => sum + (w.sets * w.reps * (w.weight || 0)), 0);
  
  // Get last 7 days for chart
  const last7Days = [...Array(7)].map((_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - i);
    return date.toISOString().split('T')[0];
  }).reverse();
  
  const workoutsPerDay = last7Days.map(date => {
    return workouts.filter(w => new Date(w.date).toISOString().split('T')[0] === date).length;
  });
  
  // Top exercises
  const exerciseCount = {};
  workouts.forEach(w => {
    exerciseCount[w.exercise] = (exerciseCount[w.exercise] || 0) + 1;
  });
  const topExercises = Object.entries(exerciseCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const lineChartData = {
    labels: last7Days.map(d => new Date(d).toLocaleDateString()),
    datasets: [
      {
        label: 'Workouts',
        data: workoutsPerDay,
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.5)',
        tension: 0.1,
        fill: true
      }
    ]
  };

  const barChartData = {
    labels: topExercises.map(e => e[0]),
    datasets: [
      {
        label: 'Times Performed',
        data: topExercises.map(e => e[1]),
        backgroundColor: 'rgba(54, 162, 235, 0.5)',
        borderColor: 'rgb(54, 162, 235)',
        borderWidth: 1
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Workout Trends'
      }
    }
  };

  // Calculate weekly progress
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - weekStart.getDay());
  const weeklyWorkouts = workouts.filter(w => new Date(w.date) >= weekStart).length;
  const weeklyProgress = user?.workoutsPerWeekGoal ? (weeklyWorkouts / user.workoutsPerWeekGoal) * 100 : 0;

  return (
    <div>
      <h1 className="mb-4"> Dashboard</h1>
      
      {/* Statistics Cards */}
      <Row className="mb-4">
        <Col md={3} sm={6} className="mb-3">
          <div className="stat-card">
            <h6>Total Workouts</h6>
            <h3>{totalWorkouts}</h3>
          </div>
        </Col>
        <Col md={3} sm={6} className="mb-3">
          <div className="stat-card" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
            <h6>Total Sets</h6>
            <h3>{totalSets}</h3>
          </div>
        </Col>
        <Col md={3} sm={6} className="mb-3">
          <div className="stat-card" style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
            <h6>Total Reps</h6>
            <h3>{totalReps}</h3>
          </div>
        </Col>
        <Col md={3} sm={6} className="mb-3">
          <div className="stat-card" style={{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' }}>
            <h6>Volume (lbs)</h6>
            <h3>{totalVolume.toLocaleString()}</h3>
          </div>
        </Col>
      </Row>
      
      {/* Goal Progress */}
      {user && (
        <Row className="mb-4">
          <Col md={6} className="mb-3">
            <Card>
              <Card.Body>
                <Card.Title> Weekly Goal Progress</Card.Title>
                <div className="text-center">
                  <h2 className="display-4">{weeklyWorkouts} / {user.workoutsPerWeekGoal}</h2>
                  <p>workouts this week</p>
                  <div className="progress" style={{ height: '30px' }}>
                    <div 
                      className="progress-bar bg-success" 
                      role="progressbar" 
                      style={{ width: `${Math.min(weeklyProgress, 100)}%` }}
                    >
                      {Math.round(weeklyProgress)}%
                    </div>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={6} className="mb-3">
            <Card>
              <Card.Body>
                <Card.Title> Current Stats</Card.Title>
                {user.weightGoal && <p><strong> Weight Goal:</strong> {user.weightGoal} lbs</p>}
                {user.preferredDuration && <p><strong> Preferred Duration:</strong> {user.preferredDuration} minutes</p>}
                <p><strong> Average Workouts/Week:</strong> {totalWorkouts > 0 ? (totalWorkouts / 4).toFixed(1) : 0}</p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}
      
      {/* Charts */}
      {workouts.length > 0 && (
        <Row>
          <Col lg={6} className="mb-4">
            <Card>
              <Card.Body>
                <Card.Title>Weekly Workout Frequency</Card.Title>
                <Line data={lineChartData} options={chartOptions} />
              </Card.Body>
            </Card>
          </Col>
          <Col lg={6} className="mb-4">
            <Card>
              <Card.Body>
                <Card.Title>Top 5 Exercises</Card.Title>
                <Bar data={barChartData} options={chartOptions} />
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}
      
      {workouts.length === 0 && (
        <Card className="text-center">
          <Card.Body>
            <Card.Title>No workouts yet! </Card.Title>
            <Card.Text>
              Start tracking your fitness journey by logging your first workout.
            </Card.Text>
            <a href="/log-workout" className="btn btn-primary">Log Your First Workout</a>
          </Card.Body>
        </Card>
      )}
    </div>
  );
}

export default Dashboard;