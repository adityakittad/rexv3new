import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Home = () => {
  const [projects, setProjects] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [siteContent, setSiteContent] = useState({
    hero_title: 'Rexora Media',
    hero_subtitle: 'Crafting Visual Stories That Captivate',
    about_text: 'We are a creative media agency specializing in stunning visual content for brands worldwide.'
  });
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [submitStatus, setSubmitStatus] = useState('');

  useEffect(() => {
    fetchProjects();
    fetchReviews();
    fetchSiteContent();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await axios.get(`${API}/projects`);
      setProjects(response.data);
    } catch (error) {
      console.error('Error fetching projects:', error);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await axios.get(`${API}/reviews`);
      setReviews(response.data);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  };

  const fetchSiteContent = async () => {
    try {
      const response = await axios.get(`${API}/site-content`);
      setSiteContent(response.data);
    } catch (error) {
      console.error('Error fetching site content:', error);
    }
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setSubmitStatus('sending');
    
    try {
      await axios.post(`${API}/contact`, contactForm);
      setSubmitStatus('success');
      setContactForm({ name: '', email: '', message: '' });
      setTimeout(() => setSubmitStatus(''), 3000);
    } catch (error) {
      console.error('Error submitting contact form:', error);
      setSubmitStatus('error');
      setTimeout(() => setSubmitStatus(''), 3000);
    }
  };

  return (
    <div className="home-page" data-testid="home-page">
      {/* Hero Section */}
      <section className="hero-section" data-testid="hero-section">
        <div className="hero-content">
          <h1 className="hero-title" data-testid="hero-title">{siteContent.hero_title}</h1>
          <p className="hero-subtitle" data-testid="hero-subtitle">{siteContent.hero_subtitle}</p>
          <a href="#contact" className="cta-button" data-testid="hero-cta-button">Get In Touch</a>
        </div>
      </section>

      {/* About Section */}
      <section className="about-section" data-testid="about-section">
        <div className="container">
          <h2 className="section-title">About Us</h2>
          <p className="about-text" data-testid="about-text">{siteContent.about_text}</p>
        </div>
      </section>

      {/* Portfolio Section */}
      <section className="portfolio-section" data-testid="portfolio-section">
        <div className="container">
          <h2 className="section-title">Our Work</h2>
          <div className="projects-grid" data-testid="projects-grid">
            {projects.length === 0 ? (
              <p className="empty-message">No projects yet. Check back soon!</p>
            ) : (
              projects.map((project) => (
                <div key={project.id} className="project-card" data-testid={`project-card-${project.id}`}>
                  <div className="project-media">
                    {project.media_type === 'video' ? (
                      <video src={project.media_url} controls />
                    ) : (
                      <img src={project.thumbnail_url || project.media_url} alt={project.title} />
                    )}
                  </div>
                  <div className="project-info">
                    <h3 data-testid={`project-title-${project.id}`}>{project.title}</h3>
                    <p data-testid={`project-description-${project.id}`}>{project.description}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      <section className="reviews-section" data-testid="reviews-section">
        <div className="container">
          <h2 className="section-title">Client Reviews</h2>
          <div className="reviews-grid" data-testid="reviews-grid">
            {reviews.length === 0 ? (
              <p className="empty-message">No reviews yet.</p>
            ) : (
              reviews.map((review) => (
                <div key={review.id} className="review-card" data-testid={`review-card-${review.id}`}>
                  <div className="review-rating" data-testid={`review-rating-${review.id}`}>
                    {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                  </div>
                  <p className="review-text" data-testid={`review-text-${review.id}`}>"{review.review_text}"</p>
                  <p className="review-author" data-testid={`review-author-${review.id}`}>- {review.client_name}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="contact-section" data-testid="contact-section">
        <div className="container">
          <h2 className="section-title">Get In Touch</h2>
          <form onSubmit={handleContactSubmit} className="contact-form" data-testid="contact-form">
            <input
              type="text"
              placeholder="Your Name"
              value={contactForm.name}
              onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
              required
              data-testid="contact-name-input"
            />
            <input
              type="email"
              placeholder="Your Email"
              value={contactForm.email}
              onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
              required
              data-testid="contact-email-input"
            />
            <textarea
              placeholder="Your Message"
              value={contactForm.message}
              onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
              required
              rows="5"
              data-testid="contact-message-textarea"
            />
            <button type="submit" disabled={submitStatus === 'sending'} data-testid="contact-submit-button">
              {submitStatus === 'sending' ? 'Sending...' : 'Send Message'}
            </button>
            {submitStatus === 'success' && (
              <p className="status-message success" data-testid="contact-success-message">Message sent successfully!</p>
            )}
            {submitStatus === 'error' && (
              <p className="status-message error" data-testid="contact-error-message">Failed to send message. Please try again.</p>
            )}
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer" data-testid="footer">
        <p>&copy; 2024 Rexora Media. All rights reserved.</p>
        <Link to="/admin-login" className="admin-link" data-testid="admin-login-link">Admin</Link>
      </footer>
    </div>
  );
};

export default Home;