#!/bin/bash

write_file() {
  local FILE_PATH="$1"
  mkdir -p "$(dirname "$FILE_PATH")"
  rm -f "$FILE_PATH"
  cat > "$FILE_PATH"
}



# CSS Files Generation Script for KickZone Frontend
# This script creates all the missing CSS files

echo "Creating frontend CSS files..."

# Common Components CSS
write_file frontend/src/styles/components/Header.css << 'EOF'
.header {
  background-color: #fff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.logo {
  font-size: 24px;
  font-weight: bold;
  color: #007bff;
  text-decoration: none;
}

.nav-menu {
  display: flex;
  align-items: center;
  gap: 20px;
}

.nav-link {
  color: #333;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.2s;
}

.nav-link:hover {
  color: #007bff;
  text-decoration: none;
}

.user-menu {
  display: flex;
  align-items: center;
  gap: 10px;
}

.username {
  font-weight: 500;
}

.logout-btn {
  background-color: #dc3545;
  color: white;
  padding: 5px 10px;
  border-radius: 4px;
  font-size: 14px;
  transition: background-color 0.2s;
}

.logout-btn:hover {
  background-color: #c82333;
  text-decoration: none;
}

@media (max-width: 768px) {
  .header-container {
    flex-direction: column;
    gap: 15px;
  }
  
  .nav-menu {
    flex-wrap: wrap;
    justify-content: center;
  }
}
EOF

write_file frontend/src/styles/components/Footer.css << 'EOF'
.footer {
  background-color: #333;
  color: #fff;
  padding: 50px 0 20px;
  margin-top: 50px;
}

.footer-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 30px;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.footer-section h3 {
  margin-bottom: 15px;
  font-size: 18px;
}

.footer-section ul {
  list-style: none;
}

.footer-section ul li {
  margin-bottom: 8px;
}

.footer-section a {
  color: #ccc;
  text-decoration: none;
  transition: color 0.2s;
}

.footer-section a:hover {
  color: #fff;
  text-decoration: underline;
}

.social-links {
  display: flex;
  gap: 15px;
}

.social-links a {
  color: #ccc;
  font-size: 18px;
}

.footer-bottom {
  text-align: center;
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid #555;
  color: #ccc;
}
EOF

write_file frontend/src/styles/components/Loading.css << 'EOF'
.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
}

.spinner {
  border: 4px solid rgba(0, 0, 0, 0.1);
  border-radius: 50%;
  border-top: 4px solid #007bff;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
EOF

write_file frontend/src/styles/components/ErrorBoundary.css << 'EOF'
.error-boundary {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 100vh;
  padding: 20px;
  text-align: center;
}

.error-boundary h1 {
  color: #dc3545;
  margin-bottom: 20px;
}

.error-boundary p {
  color: #6c757d;
  font-size: 16px;
  max-width: 600px;
}
EOF

# Auth Components CSS
write_file frontend/src/styles/components/LoginForm.css << 'EOF'
.login-form {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 40px;
  width: 100%;
  max-width: 400px;
}

.login-form h2 {
  text-align: center;
  margin-bottom: 10px;
  color: #333;
}

.login-form p {
  text-align: center;
  margin-bottom: 30px;
  color: #6c757d;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
}

.form-group input {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 16px;
}

.form-group input:focus {
  border-color: #007bff;
  outline: none;
  box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
}

.submit-button {
  background-color: #007bff;
  color: white;
  padding: 10px 20px;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 500;
  transition: background-color 0.2s;
  width: 100%;
  cursor: pointer;
}

.submit-button:hover {
  background-color: #0069d9;
}

.submit-button:disabled {
  background-color: #6c757d;
  cursor: not-allowed;
}
EOF

write_file frontend/src/styles/components/RegisterForm.css << 'EOF'
.register-form {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 40px;
  width: 100%;
  max-width: 500px;
}

.register-form h2 {
  text-align: center;
  margin-bottom: 10px;
  color: #333;
}

.register-form p {
  text-align: center;
  margin-bottom: 30px;
  color: #6c757d;
}

.form-row {
  display: flex;
  gap: 20px;
}

.form-row .form-group {
  flex: 1;
}

.form-group select {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 16px;
}

.form-group select:focus {
  border-color: #007bff;
  outline: none;
  box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
}
EOF

write_file frontend/src/styles/components/ProtectedRoute.css << 'EOF'
.protected-route {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
}

.protected-route-message {
  text-align: center;
  padding: 20px;
  background-color: #f8f9fa;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  max-width: 400px;
}
EOF

# Pitches Components CSS
write_file frontend/src/styles/components/PitchCard.css << 'EOF'
.pitch-card {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  transition: transform 0.2s, box-shadow 0.2s;
}

.pitch-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.pitch-card-image {
  height: 200px;
  overflow: hidden;
}

.pitch-card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.pitch-card-no-image {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f8f9fa;
  color: #6c757d;
}

.pitch-card-content {
  padding: 20px;
}

.pitch-card-name {
  margin-bottom: 10px;
  font-size: 20px;
  color: #333;
}

.pitch-card-location {
  margin-bottom: 15px;
  color: #6c757d;
}

.pitch-card-details {
  margin-bottom: 15px;
}

.pitch-card-detail {
  display: flex;
  justify-content: space-between;
  margin-bottom: 5px;
}

.detail-label {
  font-weight: 500;
}

.detail-value {
  color: #555;
}

.pitch-card-link {
  display: inline-block;
  background-color: #007bff;
  color: white;
  padding: 8px 16px;
  border-radius: 4px;
  text-align: center;
  transition: background-color 0.2s;
  text-decoration: none;
}

.pitch-card-link:hover {
  background-color: #0069d9;
  text-decoration: none;
  color: white;
}
EOF

write_file frontend/src/styles/components/PitchList.css << 'EOF'
.pitch-list-container {
  padding: 20px 0;
}

.pitch-list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.pitch-list-header h1 {
  color: #333;
}

.location-toggle {
  background-color: #f8f9fa;
  border: 1px solid #ddd;
  padding: 8px 16px;
  border-radius: 4px;
  transition: background-color 0.2s, border-color 0.2s;
}

.location-toggle.active {
  background-color: #007bff;
  color: white;
  border-color: #007bff;
}

.location-error {
  background-color: #f8d7da;
  color: #721c24;
  padding: 10px 15px;
  border-radius: 4px;
  margin-bottom: 20px;
}

.pitch-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.no-results {
  text-align: center;
  padding: 40px 0;
  color: #6c757d;
}
EOF

write_file frontend/src/styles/components/PitchFilter.css << 'EOF'
.pitch-filter {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.filter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  border-bottom: 1px solid #eee;
  cursor: pointer;
}

.filter-header h3 {
  margin: 0;
}

.filter-toggle {
  background: none;
  border: none;
  font-size: 18px;
  transition: transform 0.2s;
}

.filter-toggle.open {
  transform: rotate(180deg);
}

.filter-content {
  padding: 20px;
}

.filter-group {
  margin-bottom: 15px;
}

.filter-group:last-child {
  margin-bottom: 0;
}

.filter-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
}

.filter-group input,
.filter-group select {
  width: 100%;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.filter-group input:focus,
.filter-group select:focus {
  border-color: #007bff;
  outline: none;
  box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
}

.filter-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 10px;
}

.filter-reset {
  background-color: #6c757d;
  color: white;
  padding: 8px 16px;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.filter-reset:hover {
  background-color: #5a6268;
}
EOF

write_file frontend/src/styles/components/PitchDetail.css << 'EOF'
.pitch-detail {
  padding: 20px 0;
}

.pitch-detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.pitch-detail-image {
  width: 100%;
  max-width: 400px;
  height: 300px;
  overflow: hidden;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.pitch-detail-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.pitch-detail-no-image {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f8f9fa;
  color: #6c757d;
  border-radius: 8px;
}

.pitch-detail-info {
  flex: 1;
  padding-left: 20px;
}

.pitch-detail h1 {
  margin-bottom: 10px;
  color: #333;
}

.pitch-details {
  margin-bottom: 20px;
}

.pitch-detail-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
}

.pitch-detail-item:last-child {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.detail-label {
  font-weight: 500;
  color: #6c757d;
}

.detail-value {
  color: #333;
}

.pitch-detail-tabs {
  display: flex;
  margin-bottom: 20px;
  border-bottom: 1px solid #eee;
}

.tab-button {
  background: none;
  border: none;
  padding: 10px 20px;
  cursor: pointer;
  font-weight: 500;
  color: #6c757d;
  border-bottom: 2px solid transparent;
}

.tab-button.active {
  color: #007bff;
  border-bottom: 2px solid #007bff;
}

.pitch-detail-content {
  padding: 20px 0;
}

.booking-success {
  background-color: #d4edda;
  border: 1px solid #c3e6cb;
  border-radius: 4px;
  padding: 20px;
  color: #155724;
}

.booking-success h2 {
  margin-bottom: 15px;
}

.booking-details p {
  margin-bottom: 5px;
}

.booking-note {
  margin-top: 15px;
  font-style: italic;
}

.modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background-color: white;
  border-radius: 8px;
  padding: 20px;
  max-width: 500px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
  position: relative;
}

.close-button {
  position: absolute;
  top: 10px;
  right: 10px;
  font-size: 24px;
  cursor: pointer;
  color: #aaa;
}

.close-button:hover {
  color: #333;
}
EOF

# Bookings Components CSS
write_file frontend/src/styles/components/BookingCard.css << 'EOF'
.booking-card {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 20px;
  margin-bottom: 20px;
  transition: transform 0.2s;
}

.booking-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.booking-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.booking-card h3 {
  margin: 0;
  color: #333;
}

.booking-status {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  text-transform: uppercase;
}

.status-pending {
  background-color: #ffc107;
  color: #212529;
}

.status-confirmed {
  background-color: #28a745;
  color: white;
}

.status-cancelled {
  background-color: #dc3545;
  color: white;
}

.status-completed {
  background-color: #6c757d;
  color: white;
}

.booking-card-details {
  margin-bottom: 15px;
}

.booking-detail {
  display: flex;
  justify-content: space-between;
  margin-bottom: 5px;
}

.booking-detail span {
  display: block;
}

.detail-label {
  font-weight: 500;
  color: #6c757d;
}

.detail-value {
  color: #333;
}

.booking-card-actions {
  display: flex;
  gap: 10px;
  margin-top: 15px;
}

.view-details-button {
  background-color: #007bff;
  color: white;
  padding: 8px 16px;
  border-radius: 4px;
  text-decoration: none;
  font-size: 14px;
  transition: background-color 0.2s;
}

.view-details-button:hover {
  background-color: #0069d9;
  text-decoration: none;
}

.cancel-button {
  background-color: #dc3545;
  color: white;
  padding: 8px 16px;
  border-radius: 4px;
  font-size: 14px;
  transition: background-color 0.2s;
}

.cancel-button:hover {
  background-color: #c82333;
}
EOF

write_file frontend/src/styles/components/BookingList.css << 'EOF'
.booking-list {
  padding: 20px 0;
}

.booking-list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.booking-list-header h1 {
  color: #333;
}

.booking-filters {
  display: flex;
  gap: 10px;
}

.filter-button {
  background-color: #f8f9fa;
  border: 1px solid #ddd;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.filter-button.active {
  background-color: #007bff;
  color: white;
  border-color: #007bff;
}

.booking-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.no-bookings {
  text-align: center;
  padding: 40px 0;
  color: #6c757d;
  background-color: #f8f9fa;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
EOF

write_file frontend/src/styles/components/BookingDetail.css << 'EOF'
.booking-detail-page {
  padding: 20px 0;
}

.booking-detail {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 20px;
  margin-bottom: 20px;
}

.booking-detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.booking-detail h1 {
  margin: 0;
  color: #333;
}

.booking-status {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  text-transform: uppercase;
}

.status-pending {
  background-color: #ffc107;
  color: #212529;
}

.status-confirmed {
  background-color: #28a745;
  color: white;
}

.status-cancelled {
  background-color: #dc3545;
  color: white;
}

.status-completed {
  background-color: #6c757d;
  color: white;
}

.booking-detail-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
}

.booking-detail-section {
  background-color: #f8f9fa;
  border-radius: 8px;
  padding: 20px;
}

.booking-detail-section h2 {
  margin-bottom: 15px;
  color: #333;
}

.booking-detail-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
}

.booking-detail-item:last-child {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.detail-label {
  font-weight: 500;
  color: #6c757d;
}

.detail-value {
  color: #333;
}

.booking-detail-actions {
  grid-column: 1 / -1;
  display: flex;
  gap: 10px;
  margin-top: 20px;
}

.back-button {
  background-color: #6c757d;
  color: white;
  padding: 10px 20px;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 500;
  transition: background-color 0.2s;
  text-decoration: none;
}

.back-button:hover {
  background-color: #5a6268;
  text-decoration: none;
}

.pay-button {
  background-color: #28a745;
  color: white;
  padding: 10px 20px;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 500;
  transition: background-color 0.2s;
  text-decoration: none;
}

.pay-button:hover {
  background-color: #218838;
  text-decoration: none;
}
EOF

write_file frontend/src/styles/components/BookingForm.css << 'EOF'
.booking-form {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 20px;
}

.booking-form h2 {
  margin-bottom: 20px;
  color: #333;
}

.availability-info {
  background-color: #e7f3ff;
  border: 1px solid #b3d9ff;
  border-radius: 4px;
  padding: 10px 15px;
  margin-bottom: 20px;
}

.availability-info.unavailable {
  background-color: #f8d7da;
  border-color: #f5c6cb;
  color: #721c24;
}

.price-info {
  background-color: #f8f9fa;
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 10px 15px;
  margin-bottom: 20px;
  font-weight: 500;
  font-size: 18px;
  color: #333;
}

.booking-success {
  background-color: #d4edda;
  border: 1px solid #c3e6cb;
  border-radius: 4px;
  padding: 20px;
  color: #155724;
}

.booking-success h2 {
  margin-bottom: 15px;
}

.booking-details p {
  margin-bottom: 5px;
}

.booking-note {
  margin-top: 15px;
  font-style: italic;
}
EOF

write_file frontend/src/styles/components/PaymentForm.css << 'EOF'
.payment-form {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 20px;
}

.payment-form h2 {
  margin-bottom: 20px;
  color: #333;
}

.booking-summary {
  background-color: #f8f9fa;
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 15px;
  margin-bottom: 20px;
}

.booking-summary h3 {
  margin-bottom: 10px;
  color: #333;
}

.booking-info p {
  margin-bottom: 5px;
  color: #555;
}

.payment-methods {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
}

.payment-method {
  display: flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
}

.payment-method input {
  width: auto;
  margin-right: 5px;
}

.card-details {
  background-color: #f8f9fa;
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 15px;
  margin-bottom: 20px;
}

.card-details .form-group {
  margin-bottom: 15px;
}

.card-details .form-group:last-child {
  margin-bottom: 0;
}

.paypal-details {
  background-color: #f8f9fa;
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 15px;
  margin-bottom: 20px;
  text-align: center;
}

.paypal-details p {
  margin: 0;
  color: #555;
}
EOF

# Reviews Components CSS
write_file frontend/src/styles/components/ReviewCard.css << 'EOF'
.review-card {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 20px;
  margin-bottom: 20px;
  transition: transform 0.2s;
}

.review-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.review-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.reviewer-info h4 {
  margin: 0;
  color: #333;
}

.review-rating {
  display: flex;
  gap: 2px;
}

.star {
  color: #ffc107;
  font-size: 16px;
}

.star.filled {
  color: #ffc107;
}

.review-date {
  color: #6c757d;
  font-size: 14px;
}

.review-comment {
  color: #333;
  line-height: 1.6;
  margin-top: 10px;
}
EOF

write_file frontend/src/styles/components/ReviewList.css << 'EOF'
.review-list {
  margin-top: 20px;
}

.review-list-empty {
  text-align: center;
  padding: 40px 0;
  color: #6c757d;
  background-color: #f8f9fa;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
EOF

write_file frontend/src/styles/components/ReviewForm.css << 'EOF'
.review-form {
  background-color: #f8f9fa;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 20px;
  margin-bottom: 20px;
}

.review-form h3 {
  margin-bottom: 15px;
  color: #333;
}

.rating-selector {
  display: flex;
  gap: 5px;
  margin-bottom: 15px;
}

.star-button {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #ddd;
  transition: color 0.2s;
}

.star-button:hover,
.star-button.selected {
  color: #ffc107;
}

.review-form textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 16px;
  resize: vertical;
  min-height: 100px;
}

.review-form textarea:focus {
  border-color: #007bff;
  outline: none;
  box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
}
EOF

# Tournaments Components CSS
write_file frontend/src/styles/components/TournamentCard.css << 'EOF'
.tournament-card {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  transition: transform 0.2s, box-shadow 0.2s;
}

.tournament-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.tournament-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  border-bottom: 1px solid #eee;
}

.tournament-card h3 {
  margin: 0;
  color: #333;
}

.discount-badge {
  background-color: #28a745;
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.tournament-card-content {
  padding: 20px;
}

.tournament-description {
  margin-bottom: 15px;
  color: #555;
  line-height: 1.6;
}

.tournament-details {
  margin-bottom: 15px;
}

.tournament-detail {
  display: flex;
  justify-content: space-between;
  margin-bottom: 5px;
}

.detail-label {
  font-weight: 500;
  color: #6c757d;
}

.detail-value {
  color: #333;
}

.tournament-card-link {
  display: inline-block;
  background-color: #007bff;
  color: white;
  padding: 8px 16px;
  border-radius: 4px;
  text-align: center;
  transition: background-color 0.2s;
  text-decoration: none;
  margin-top: 15px;
}

.tournament-card-link:hover {
  background-color: #0069d9;
  text-decoration: none;
  color: white;
}

.registration-closed {
  margin-top: 10px;
  padding: 8px 12px;
  background-color: #f8d7da;
  color: #721c24;
  border-radius: 4px;
  font-size: 12px;
  text-align: center;
}
EOF

write_file frontend/src/styles/components/TournamentList.css << 'EOF'
.tournament-list {
  padding: 20px 0;
}

.tournament-list-header {
  margin-bottom: 30px;
}

.tournament-list-header h1 {
  color: #333;
}

.tournament-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.no-tournaments {
  text-align: center;
  padding: 40px 0;
  color: #6c757d;
  background-color: #f8f9fa;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
EOF

write_file frontend/src/styles/components/TournamentDetail.css << 'EOF'
.tournament-detail-page {
  padding: 20px 0;
}

.tournament-detail {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 20px;
  margin-bottom: 20px;
}

.tournament-detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.tournament-detail h1 {
  margin: 0;
  color: #333;
}

.tournament-status {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  text-transform: uppercase;
}

.status-open {
  background-color: #28a745;
  color: white;
}

.status-closed {
  background-color: #dc3545;
  color: white;
}

.tournament-detail-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
}

.tournament-detail-section {
  background-color: #f8f9fa;
  border-radius: 8px;
  padding: 20px;
}

.tournament-detail-section h2 {
  margin-bottom: 15px;
  color: #333;
}

.tournament-info {
  margin-bottom: 15px;
}

.tournament-info p {
  margin-bottom: 5px;
  color: #555;
  line-height: 1.6;
}

.tournament-details {
  margin-bottom: 15px;
}

.tournament-detail {
  display: flex;
  justify-content: space-between;
  margin-bottom: 5px;
}

.detail-label {
  font-weight: 500;
  color: #6c757d;
}

.detail-value {
  color: #333;
}

.register-button {
  background-color: #28a745;
  color: white;
  padding: 10px 20px;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 500;
  transition: background-color 0.2s;
  text-decoration: none;
  margin-top: 15px;
}

.register-button:hover {
  background-color: #218838;
  text-decoration: none;
}

.registration-closed {
  margin-top: 10px;
  padding: 8px 12px;
  background-color: #f8d7da;
  color: #721c24;
  border-radius: 4px;
  font-size: 12px;
  text-align: center;
}

.teams-section {
  margin-top: 20px;
}

.teams-section h2 {
  margin-bottom: 15px;
  color: #333;
}
EOF

write_file frontend/src/styles/components/TeamRegistrationForm.css << 'EOF'
.team-registration-form {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 20px;
}

.team-registration-form h2 {
  margin-bottom: 20px;
  color: #333;
}

.team-registration-form .form-group {
  margin-bottom: 15px;
}

.team-registration-form .form-group:last-child {
  margin-bottom: 0;
}

.submit-button {
  background-color: #007bff;
  color: white;
  padding: 10px 20px;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 500;
  transition: background-color 0.2s;
  width: 100%;
  cursor: pointer;
}

.submit-button:hover {
  background-color: #0069d9;
}

.submit-button:disabled {
  background-color: #6c757d;
  cursor: not-allowed;
}
EOF

write_file frontend/src/styles/components/TournamentTeamList.css << 'EOF'
.tournament-team-list {
  margin-top: 20px;
}

.tournament-team-card {
  background-color: #f8f9fa;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 15px;
  margin-bottom: 15px;
  transition: transform 0.2s;
}

.tournament-team-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.tournament-team-card h4 {
  margin-bottom: 10px;
  color: #333;
}

.team-details {
  margin-bottom: 10px;
}

.team-details p {
  margin-bottom: 5px;
  color: #555;
}

.detail-label {
  font-weight: 500;
  color: #6c757d;
}

.detail-value {
  color: #333;
}

.tournament-team-list-empty {
  text-align: center;
  padding: 40px 0;
  color: #6c757d;
  background-color: #f8f9fa;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
EOF

# Messages Components CSS
write_file frontend/src/styles/components/MessageCard.css << 'EOF'
.message-card {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 20px;
  margin-bottom: 20px;
  transition: transform 0.2s;
  cursor: pointer;
}

.message-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.message-card.unread {
  border-left: 4px solid #007bff;
}

.message-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.message-sender {
  font-weight: 500;
  color: #333;
}

.message-date {
  color: #6c757d;
  font-size: 14px;
}

.message-content {
  color: #333;
  line-height: 1.6;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.unread-indicator {
  position: absolute;
  top: 10px;
  right: 10px;
  background-color: #007bff;
  color: white;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}
EOF

write_file frontend/src/styles/components/MessageList.css << 'EOF'
.message-list {
  padding: 20px 0;
}

.message-list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.message-list-header h1 {
  color: #333;
}

.compose-button {
  background-color: #007bff;
  color: white;
  padding: 8px 16px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  transition: background-color 0.2s;
}

.compose-button:hover {
  background-color: #0069d9;
}

.message-filters {
  display: flex;
  gap: 10px;
}

.filter-button {
  background-color: #f8f9fa;
  border: 1px solid #ddd;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.filter-button.active {
  background-color: #007bff;
  color: white;
  border-color: #007bff;
}

.message-cards {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.no-messages {
  text-align: center;
  padding: 40px 0;
  color: #6c757d;
  background-color: #f8f9fa;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
EOF

write_file frontend/src/styles/components/MessageForm.css << 'EOF'
.message-form {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 20px;
}

.message-form h2 {
  margin-bottom: 20px;
  color: #333;
}

.message-form .form-group {
  margin-bottom: 15px;
}

.message-form .form-group:last-child {
  margin-bottom: 0;
}

.message-form textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 16px;
  resize: vertical;
  min-height: 100px;
}

.message-form textarea:focus {
  border-color: #007bff;
  outline: none;
  box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
}

.submit-button {
  background-color: #007bff;
  color: white;
  padding: 10px 20px;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 500;
  transition: background-color 0.2s;
  width: 100%;
  cursor: pointer;
}

.submit-button:hover {
  background-color: #0069d9;
}

.submit-button:disabled {
  background-color: #6c757d;
  cursor: not-allowed;
}
EOF

# Promotions Components CSS
write_file frontend/src/styles/components/PromotionCard.css << 'EOF'
.promotion-card {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  transition: transform 0.2s, box-shadow 0.2s;
}

.promotion-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.promotion-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  border-bottom: 1px solid #eee;
}

.promotion-card h3 {
  margin: 0;
  color: #333;
}

.discount-badge {
  background-color: #28a745;
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.promotion-card-content {
  padding: 20px;
}

.promotion-description {
  margin-bottom: 15px;
  color: #555;
  line-height: 1.6;
}

.promotion-details {
  margin-bottom: 15px;
}

.promotion-detail {
  display: flex;
  justify-content: space-between;
  margin-bottom: 5px;
}

.detail-label {
  font-weight: 500;
  color: #6c757d;
}

.detail-value {
  color: #333;
}

.use-promotion-button {
  display: inline-block;
  background-color: #28a745;
  color: white;
  padding: 8px 16px;
  border-radius: 4px;
  text-align: center;
  transition: background-color 0.2s;
  text-decoration: none;
  margin-top: 15px;
}

.use-promotion-button:hover {
  background-color: #218838;
  text-decoration: none;
}

.promotion-expired {
  margin-top: 10px;
  padding: 8px 12px;
  background-color: #f8d7da;
  color: #721c24;
  border-radius: 4px;
  font-size: 12px;
  text-align: center;
}
EOF

write_file frontend/src/styles/components/PromotionList.css << 'EOF'
.promotion-list {
  padding: 20px 0;
}

.promotion-list-header {
  margin-bottom: 30px;
}

.promotion-list-header h1 {
  color: #333;
}

.promotion-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.no-promotions {
  text-align: center;
  padding: 40px 0;
  color: #6c757d;
  background-color: #f8f9fa;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
EOF

write_file frontend/src/styles/components/PromotionForm.css << 'EOF'
.promotion-form {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 20px;
}

.promotion-form h2 {
  margin-bottom: 20px;
  color: #333;
}

.promotion-form .form-group {
  margin-bottom: 15px;
}

.promotion-form .form-group:last-child {
  margin-bottom: 0;
}

.promotion-form .form-row {
  display: flex;
  gap: 20px;
}

.promotion-form .form-row .form-group {
  flex: 1;
}

.submit-button {
  background-color: #007bff;
  color: white;
  padding: 10px 20px;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 500;
  transition: background-color 0.2s;
  width: 100%;
  cursor: pointer;
}

.submit-button:hover {
  background-color: #0069d9;
}

.submit-button:disabled {
  background-color: #6c757d;
  cursor: not-allowed;
}
EOF

# Dashboard Components CSS
write_file frontend/src/styles/components/Dashboard.css << 'EOF'
.dashboard {
  padding: 20px 0;
}

.dashboard-header {
  margin-bottom: 30px;
}

.dashboard-header h1 {
  color: #333;
  margin-bottom: 10px;
}

.dashboard-header p {
  color: #6c757d;
}

.dashboard-content {
  display: grid;
  grid-template-columns: 1fr;
  gap: 30px;
}

.dashboard-section {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 20px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h2 {
  color: #333;
}

.view-all-link {
  color: #007bff;
  text-decoration: none;
  font-size: 14px;
}

.view-all-link:hover {
  text-decoration: underline;
}

.dashboard-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.dashboard-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  border: 1px solid #eee;
  border-radius: 4px;
  transition: transform 0.2s;
}

.dashboard-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.item-info h3 {
  margin-bottom: 5px;
  color: #333;
}

.item-info p {
  margin-bottom: 0;
  color: #6c757d;
  font-size: 14px;
}

.item-price {
  font-weight: 500;
  color: #28a745;
}

.item-status {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.item-rating {
  color: #ffc107;
}

.item-actions {
  display: flex;
  gap: 10px;
}

.empty-state {
  text-align: center;
  padding: 30px 0;
  color: #6c757d;
}

.quick-actions {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 15px;
}

.action-button {
  display: block;
  background-color: #f8f9fa;
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 15px;
  text-align: center;
  color: #333;
  text-decoration: none;
  transition: background-color 0.2s, border-color 0.2s;
}

.action-button:hover {
  background-color: #e9ecef;
  border-color: #adb5bd;
  text-decoration: none;
  color: #333;
}

.dashboard-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 20px;
  text-align: center;
}

.stat-card h2 {
  font-size: 32px;
  margin-bottom: 5px;
  color: #007bff;
}

.stat-card p {
  margin-bottom: 10px;
  color: #6c757d;
}

.stat-link {
  display: block;
  color: #007bff;
  text-decoration: none;
  font-size: 14px;
}

.stat-link:hover {
  text-decoration: underline;
}

.alert {
  border-left: 4px solid #ffc107;
}

.alert-message {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
}

@media (max-width: 768px) {
  .dashboard-stats {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .quick-actions {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .dashboard-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .item-actions {
    width: 100%;
    justify-content: flex-end;
  }
}
EOF

# Pages CSS
write_file frontend/src/styles/pages/Home.css << 'EOF'
.home {
  min-height: 100vh;
}

.hero {
  background-color: #007bff;
  color: white;
  padding: 100px 0;
  text-align: center;
}

.hero-content {
  max-width: 800px;
  margin: 0 auto;
  padding: 0 20px;
}

.hero h1 {
  font-size: 48px;
  margin-bottom: 20px;
}

.hero p {
  font-size: 20px;
  margin-bottom: 30px;
  opacity: 0.9;
}

.hero-buttons {
  display: flex;
  gap: 15px;
  justify-content: center;
}

.primary-button {
  background-color: #fff;
  color: #007bff;
  padding: 12px 24px;
  border-radius: 4px;
  font-size: 18px;
  font-weight: 500;
  transition: background-color 0.2s, color 0.2s;
}

.primary-button:hover {
  background-color: #f8f9fa;
  color: #007bff;
  text-decoration: none;
}

.secondary-button {
  background-color: transparent;
  color: white;
  border: 2px solid white;
  padding: 12px 24px;
  border-radius: 4px;
  font-size: 18px;
  font-weight: 500;
  transition: background-color 0.2s, color 0.2s;
}

.secondary-button:hover {
  background-color: white;
  color: #007bff;
  text-decoration: none;
}

.features {
  padding: 80px 0;
}

.features h2 {
  text-align: center;
  margin-bottom: 50px;
  font-size: 36px;
  color: #333;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 30px;
}

.feature-card {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 30px;
  text-align: center;
  transition: transform 0.2s, box-shadow 0.2s;
}

.feature-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.feature-icon {
  font-size: 48px;
  margin-bottom: 20px;
}

.feature-card h3 {
  margin-bottom: 15px;
  font-size: 22px;
  color: #333;
}

.feature-card p {
  color: #6c757d;
  line-height: 1.6;
}

.how-it-works {
  background-color: #f8f9fa;
  padding: 80px 0;
}

.how-it-works h2 {
  text-align: center;
  margin-bottom: 50px;
  font-size: 36px;
  color: #333;
}

.steps {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 30px;
}

.step {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 30px;
  text-align: center;
  position: relative;
}

.step-number {
  position: absolute;
  top: -20px;
  left: 50%;
  transform: translateX(-50%);
  width: 40px;
  height: 40px;
  background-color: #007bff;
  color: white;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 20px;
  font-weight: bold;
}

.step h3 {
  margin: 15px 0 10px;
  font-size: 20px;
  color: #333;
}

.step p {
  color: #6c757d;
  line-height: 1.6;
}

.cta {
  background-color: #28a745;
  color: white;
  padding: 80px 0;
  text-align: center;
}

.cta h2 {
  font-size: 36px;
  margin-bottom: 20px;
}

.cta p {
  font-size: 20px;
  margin-bottom: 30px;
  opacity: 0.9;
}

.cta .primary-button {
  background-color: white;
  color: #28a745;
}

.cta .primary-button:hover {
  background-color: #f8f9fa;
  color: #28a745;
}

@media (max-width: 768px) {
  .hero {
    padding: 60px 0;
  }
  
  .hero h1 {
    font-size: 36px;
  }
  
  .hero p {
    font-size: 18px;
  }
  
  .hero-buttons {
    flex-direction: column;
    align-items: center;
  }
  
  .features, .how-it-works, .cta {
    padding: 60px 0;
  }
  
  .features h2, .how-it-works h2, .cta h2 {
    font-size: 28px;
  }
}
EOF

write_file frontend/src/styles/pages/Login.css << 'EOF'
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f8f9fa;
}

.login-form-container {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 40px;
  width: 100%;
  max-width: 400px;
}

.login-form-container h1 {
  text-align: center;
  margin-bottom: 10px;
  color: #333;
}

.login-form-container p {
  text-align: center;
  margin-bottom: 30px;
  color: #6c757d;
}

.login-footer {
  text-align: center;
  margin-top: 20px;
}

.login-footer a {
  color: #007bff;
  text-decoration: none;
}

.login-footer a:hover {
  text-decoration: underline;
}
EOF

write_file frontend/src/styles/pages/Register.css << 'EOF'
.register-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f8f9fa;
}

.register-form-container {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 40px;
  width: 100%;
  max-width: 500px;
}

.register-form-container h1 {
  text-align: center;
  margin-bottom: 10px;
  color: #333;
}

.register-form-container p {
  text-align: center;
  margin-bottom: 30px;
  color: #6c757d;
}

.register-footer {
  text-align: center;
  margin-top: 20px;
}

.register-footer a {
  color: #007bff;
  text-decoration: none;
}

.register-footer a:hover {
  text-decoration: underline;
}
EOF

write_file frontend/src/styles/pages/Profile.css << 'EOF'
.profile-page {
  padding: 20px 0;
}

.profile-page h1 {
  margin-bottom: 30px;
  color: #333;
}

.profile-content {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 30px;
}

.profile-form {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 20px;
}

.profile-form h2 {
  margin-bottom: 20px;
  color: #333;
}

.profile-info {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 20px;
}

.profile-info h2 {
  margin-bottom: 20px;
  color: #333;
}

.info-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
  padding-bottom: 15px;
  border-bottom: 1px solid #eee;
}

.info-item:last-child {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.info-label {
  font-weight: 500;
  color: #6c757d;
}

.info-value {
  color: #333;
}

@media (max-width: 768px) {
  .profile-content {
    grid-template-columns: 1fr;
  }
}
EOF

write_file frontend/src/styles/pages/Pitches.css << 'EOF'
.pitches-page {
  padding: 20px 0;
}
EOF

write_file frontend/src/styles/pages/PitchDetail.css << 'EOF'
.pitch-detail-page {
  padding: 20px 0;
}
EOF

write_file frontend/src/styles/pages/Bookings.css << 'EOF'
.bookings-page {
  padding: 20px 0;
}
EOF

write_file frontend/src/styles/pages/BookingDetail.css << 'EOF'
.booking-detail-page {
  padding: 20px 0;
}
EOF

write_file frontend/src/styles/pages/Tournaments.css << 'EOF'
.tournaments-page {
  padding: 20px 0;
}
EOF

write_file frontend/src/styles/pages/TournamentDetail.css << 'EOF'
.tournament-detail-page {
  padding: 20px 0;
}
EOF

write_file frontend/src/styles/pages/Messages.css << 'EOF'
.messages-page {
  padding: 20px 0;
}
EOF

write_file frontend/src/styles/pages/Dashboard.css << 'EOF'
.dashboard-page {
  padding: 20px 0;
}
EOF

write_file frontend/src/styles/pages/NotFound.css << 'EOF'
.not-found {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f8f9fa;
}

.not-found .container {
  text-align: center;
  padding: 40px;
}

.not-found h1 {
  font-size: 48px;
  color: #333;
  margin-bottom: 20px;
}

.not-found p {
  font-size: 18px;
  color: #6c757d;
  margin-bottom: 30px;
}

.not-found .home-link {
  display: inline-block;
  background-color: #007bff;
  color: white;
  padding: 12px 24px;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 500;
  transition: background-color 0.2s;
  text-decoration: none;
}

.not-found .home-link:hover {
  background-color: #0069d9;
  text-decoration: none;
}
EOF

# Global CSS
write_file frontend/src/index.css << 'EOF'
body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  background-color: #f8f9fa;
  color: #333;
  line-height: 1.6;
}

code {
  font-family: source-code-pro, Menlo, Monaco, Consolas, 'Courier New',
    monospace;
}

.App {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.main-content {
  flex: 1;
}
EOF

echo "All CSS files created successfully!"
echo ""
echo "Now you can run the main setup script to create the remaining files:"
echo "   ./setup.sh"