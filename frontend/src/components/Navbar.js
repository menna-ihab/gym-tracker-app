import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Navbar as BootstrapNavbar, Nav, Container } from 'react-bootstrap';

function Navbar() {
  const location = useLocation();
  
  return (
    <BootstrapNavbar bg="dark" variant="dark" expand="lg" className="mb-4">
      <Container>
        <BootstrapNavbar.Brand as={Link} to="/">
           Gym Tracker
        </BootstrapNavbar.Brand>
        <BootstrapNavbar.Toggle aria-controls="basic-navbar-nav" />
        <BootstrapNavbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto">
            <Nav.Link 
              as={Link} 
              to="/" 
              active={location.pathname === '/'}
              className={location.pathname === '/' ? 'active' : ''}
            >
               Dashboard
            </Nav.Link>
            <Nav.Link 
              as={Link} 
              to="/log-workout" 
              active={location.pathname === '/log-workout'}
              className={location.pathname === '/log-workout' ? 'active' : ''}
            >
               Log Workout
            </Nav.Link>
            <Nav.Link 
              as={Link} 
              to="/my-workouts" 
              active={location.pathname === '/my-workouts'}
              className={location.pathname === '/my-workouts' ? 'active' : ''}
            >
               My Workouts
            </Nav.Link>
            <Nav.Link 
              as={Link} 
              to="/profile" 
              active={location.pathname === '/profile'}
              className={location.pathname === '/profile' ? 'active' : ''}
            >
               Profile
            </Nav.Link>
          </Nav>
        </BootstrapNavbar.Collapse>
      </Container>
    </BootstrapNavbar>
  );
}

export default Navbar;