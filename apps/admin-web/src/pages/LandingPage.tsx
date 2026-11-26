import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  X,
} from 'lucide-react';
import EbizTechLogo from '../components/EbizTechLogo';
import { useToast } from '../context/ToastContext';
import './LandingPage.css';

interface DemoInquiry {
  id: string;
  fullName: string;
  brandName: string;
  city: string;
  phone: string;
  timeSlot: string;
  submittedAt: string;
}

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const [demoSubmittedRef, setDemoSubmittedRef] = useState<string | null>(null);

  // Demo Form State
  const [fullName, setFullName] = useState('');
  const [brandName, setBrandName] = useState('');
  const [city, setCity] = useState('');
  const [phone, setPhone] = useState('');
  const [timeSlot, setTimeSlot] = useState('Morning (10:00 AM - 1:00 PM)');

  // Policy Modals State
  const [activePolicyModal, setActivePolicyModal] = useState<'privacy' | 'terms' | null>(null);

  const handleOpenDemo = () => {
    setDemoSubmittedRef(null);
    setIsDemoModalOpen(true);
  };

  const handleDemoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !brandName.trim() || !city.trim() || !phone.trim()) {
      showToast('Please fill in all required fields.', 'error');
      return;
    }

    const refId = `DEMO-${Math.floor(100000 + Math.random() * 900000)}`;
    const newInquiry: DemoInquiry = {
      id: refId,
      fullName: fullName.trim(),
      brandName: brandName.trim(),
      city: city.trim(),
      phone: phone.trim(),
      timeSlot,
      submittedAt: new Date().toISOString(),
    };

    try {
      const existing = JSON.parse(localStorage.getItem('ebiz_demo_inquiries') || '[]');
      existing.push(newInquiry);
      localStorage.setItem('ebiz_demo_inquiries', JSON.stringify(existing));
    } catch {
      // Fallback if storage unavailable
    }

    setDemoSubmittedRef(refId);
    showToast(`Demo requested successfully. Reference: ${refId}`, 'success', 'Demo Scheduled');
  };

  const handleScrollTo = (elementId: string) => {
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="mkt-page">
      {/* Top Navigation */}
      <header className="mkt-nav">
        <div className="mkt-nav-inner">
          <div className="mkt-nav-brand" onClick={() => navigate('/')}>
            <EbizTechLogo height={32} theme="dark" variant="vector" showTagline={false} />
          </div>

          <nav className="mkt-nav-links" aria-label="Marketing Navigation">
            <button
              type="button"
              className="mkt-nav-link"
              style={{ background: 'none', border: 'none', cursor: 'pointer' }}
              onClick={() => handleScrollTo('guest-ordering')}
            >
              Guest Ordering
            </button>
            <button
              type="button"
              className="mkt-nav-link"
              style={{ background: 'none', border: 'none', cursor: 'pointer' }}
              onClick={() => handleScrollTo('waiter-floor')}
            >
              Floor POS
            </button>
            <button
              type="button"
              className="mkt-nav-link"
              style={{ background: 'none', border: 'none', cursor: 'pointer' }}
              onClick={() => handleScrollTo('kitchen-kds')}
            >
              Kitchen Display
            </button>
            <button
              type="button"
              className="mkt-nav-link"
              style={{ background: 'none', border: 'none', cursor: 'pointer' }}
              onClick={() => handleScrollTo('billing-payments')}
            >
              Billing
            </button>
            <button
              type="button"
              className="mkt-nav-link"
              style={{ background: 'none', border: 'none', cursor: 'pointer' }}
              onClick={() => handleScrollTo('reporting-operations')}
            >
              Operations
            </button>
          </nav>

          <div className="mkt-nav-actions">
            <button
              type="button"
              className="mkt-btn-secondary"
              data-testid="nav-signin-btn"
              onClick={() => navigate('/login')}
            >
              Sign in
            </button>
            <button
              type="button"
              className="mkt-btn-primary"
              data-testid="nav-demo-btn"
              onClick={handleOpenDemo}
            >
              Book a demo
            </button>
          </div>
        </div>
      </header>

      {/* 1. HERO */}
      <section className="mkt-hero">
        <div className="mkt-container">
          <div className="mkt-hero-content">
            <h1>Your entire restaurant floor, under control</h1>
            <p>
              From the first order to the final payment, EBIZ RestaurantOS brings your dining room, service team, kitchen and billing desk into one connected workspace.
            </p>
            <div className="mkt-hero-actions">
              <button
                type="button"
                className="mkt-btn-primary"
                data-testid="hero-demo-btn"
                onClick={handleOpenDemo}
              >
                Book a demo
              </button>
              <button
                type="button"
                className="mkt-btn-secondary"
                data-testid="hero-explore-btn"
                onClick={() => handleScrollTo('waiter-floor')}
              >
                Explore the platform
              </button>
            </div>
          </div>

          <div className="mkt-hero-visual">
            <img
              src="/screenshots/hero-waiter-floor.png"
              alt="Waiter floor plan and table seating duration view in EBIZ RestaurantOS"
              data-testid="hero-screenshot"
            />
          </div>
        </div>
      </section>

      {/* 2. THE GUEST ORDERING EXPERIENCE */}
      <section id="guest-ordering" className="mkt-section mkt-section-alt">
        <div className="mkt-container">
          <div className="mkt-grid-2">
            <div>
              <div className="mkt-section-header">
                <h2>Give every guest a clearer way to order</h2>
                <p>
                  Let guests explore the menu, understand each dish and place an order from their table when the QR ordering flow is implemented and verified. Present useful dish information clearly, including ingredients, allergy details, spice level, portion size and available offers, only where those fields are supported by the product.
                </p>
              </div>

              <div className="mkt-points-list">
                <div className="mkt-point-item">
                  <div className="mkt-point-dot" />
                  <div className="mkt-point-text">
                    Portion size variants and preparation modifier selection
                  </div>
                </div>
                <div className="mkt-point-item">
                  <div className="mkt-point-dot" />
                  <div className="mkt-point-text">
                    Dietary categorization with vegetarian and non-vegetarian filters
                  </div>
                </div>
                <div className="mkt-point-item">
                  <div className="mkt-point-dot" />
                  <div className="mkt-point-text">
                    Direct order submission to the live kitchen queue
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="mkt-btn-secondary"
                data-testid="preview-guest-menu-btn"
                onClick={() => navigate('/menu/T-01')}
              >
                Open sample table menu <ArrowRight size={15} />
              </button>
            </div>

            <div className="mkt-screenshot-card">
              <img
                src="/screenshots/guest-qr-ordering.png"
                alt="Guest digital menu with portion sizes and dietary information"
                data-testid="guest-ordering-screenshot"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. WAITER AND ORDER MANAGEMENT */}
      <section id="waiter-floor" className="mkt-section">
        <div className="mkt-container">
          <div className="mkt-grid-2">
            <div className="mkt-screenshot-card">
              <img
                src="/screenshots/waiter-pos-cart.png"
                alt="Waiter POS cart with dish customization and kitchen ticket routing"
                data-testid="waiter-pos-screenshot"
              />
            </div>

            <div>
              <div className="mkt-section-header">
                <h2>Keep every table moving</h2>
                <p>
                  Give your service team a live view of table activity. Staff can manage table orders, add preparation notes and send order tickets to the kitchen without losing track of the dining room.
                </p>
              </div>

              <div className="mkt-points-list">
                <div className="mkt-point-item">
                  <div className="mkt-point-dot" />
                  <div className="mkt-point-text">See table status and seating duration</div>
                </div>
                <div className="mkt-point-item">
                  <div className="mkt-point-dot" />
                  <div className="mkt-point-text">Add guest counts and special preparation notes</div>
                </div>
                <div className="mkt-point-item">
                  <div className="mkt-point-dot" />
                  <div className="mkt-point-text">Check menu availability before sending an order</div>
                </div>
                <div className="mkt-point-item">
                  <div className="mkt-point-dot" />
                  <div className="mkt-point-text">Track the order from the floor to the kitchen</div>
                </div>
              </div>

              <button
                type="button"
                className="mkt-btn-secondary"
                data-testid="preview-waiter-pos-btn"
                onClick={() => navigate('/waiter/orders')}
              >
                View waiter floor plan <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. KITCHEN DISPLAY */}
      <section id="kitchen-kds" className="mkt-section mkt-section-alt">
        <div className="mkt-container">
          <div className="mkt-grid-2">
            <div>
              <div className="mkt-section-header">
                <h2>The kitchen knows what to prepare next</h2>
                <p>
                  New order tickets reach the kitchen display, where the team can follow preparation progress, work by station and update each ticket as food moves from preparation to ready and served.
                </p>
              </div>

              <div className="mkt-points-list">
                <div className="mkt-point-item">
                  <div className="mkt-point-dot" />
                  <div className="mkt-point-text">View active kitchen tickets</div>
                </div>
                <div className="mkt-point-item">
                  <div className="mkt-point-dot" />
                  <div className="mkt-point-text">Track preparation time</div>
                </div>
                <div className="mkt-point-item">
                  <div className="mkt-point-dot" />
                  <div className="mkt-point-text">Route work to the appropriate kitchen station</div>
                </div>
                <div className="mkt-point-item">
                  <div className="mkt-point-dot" />
                  <div className="mkt-point-text">Update ticket status as work progresses</div>
                </div>
              </div>

              <button
                type="button"
                className="mkt-btn-secondary"
                data-testid="preview-kitchen-kds-btn"
                onClick={() => navigate('/kitchen/live')}
              >
                Open live kitchen display <ArrowRight size={15} />
              </button>
            </div>

            <div className="mkt-screenshot-card">
              <img
                src="/screenshots/kitchen-kds-stream.png"
                alt="Kitchen Display System with active tickets and station filters"
                data-testid="kitchen-kds-screenshot"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 5. GUEST ASSISTANCE AND IN-DINING EXPERIENCE */}
      <section id="guest-assistance" className="mkt-section">
        <div className="mkt-container">
          <div className="mkt-section-header" style={{ maxWidth: '780px' }}>
            <h2>Make it easier for guests to get help</h2>
            <p>
              Guests can request table assistance or ask for their bill directly from the digital menu interface, immediately notifying the floor team. Planned additions such as guest Wi-Fi and interactive table features are designed to complement this flow as they join the platform.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '24px',
              marginTop: '32px',
            }}
          >
            <div
              style={{
                background: 'var(--ebiz-surface)',
                padding: '24px',
                borderRadius: '12px',
                border: '1px solid var(--ebiz-border)',
              }}
            >
              <h3 style={{ fontSize: '18px', marginBottom: '8px' }}>One-Tap Waiter Call</h3>
              <p style={{ fontSize: '14px' }}>
                Guests tap assistance from their table device. The request instantly highlights the specific table on the floor captain view.
              </p>
            </div>

            <div
              style={{
                background: 'var(--ebiz-surface)',
                padding: '24px',
                borderRadius: '12px',
                border: '1px solid var(--ebiz-border)',
              }}
            >
              <h3 style={{ fontSize: '18px', marginBottom: '8px' }}>Table Bill Request</h3>
              <p style={{ fontSize: '14px' }}>
                When finished, guests request their bill directly from the menu. Cashiers receive immediate notice to prepare settlement.
              </p>
            </div>

            <div
              style={{
                background: 'var(--ebiz-surface)',
                padding: '24px',
                borderRadius: '12px',
                border: '1px solid var(--ebiz-border)',
              }}
            >
              <h3 style={{ fontSize: '18px', marginBottom: '8px' }}>Live Order Tracking</h3>
              <p style={{ fontSize: '14px' }}>
                Guests can follow their order status from confirmed to cooking and served without having to flag down staff.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. BILLING AND PAYMENT */}
      <section id="billing-payments" className="mkt-section mkt-section-alt">
        <div className="mkt-container">
          <div className="mkt-grid-2">
            <div className="mkt-screenshot-card">
              <img
                src="/screenshots/cashier-split-billing.png"
                alt="Cashier billing terminal with multi-tender settlement and bill split modal"
                data-testid="billing-screenshot"
              />
            </div>

            <div>
              <div className="mkt-section-header">
                <h2>Make checkout clear for guests and staff</h2>
                <p>
                  Help the cashier settle orders with supported payment methods, manage split tenders and issue a receipt. Show the exact payment methods and checkout options available in the running product.
                </p>
              </div>

              <div className="mkt-points-list">
                <div className="mkt-point-item">
                  <div className="mkt-point-dot" />
                  <div className="mkt-point-text">Cash, UPI and card payments</div>
                </div>
                <div className="mkt-point-item">
                  <div className="mkt-point-dot" />
                  <div className="mkt-point-text">Split tender checkout where supported</div>
                </div>
                <div className="mkt-point-item">
                  <div className="mkt-point-dot" />
                  <div className="mkt-point-text">Clear bill totals and applicable taxes</div>
                </div>
                <div className="mkt-point-item">
                  <div className="mkt-point-dot" />
                  <div className="mkt-point-text">Thermal receipt preview and printing</div>
                </div>
              </div>

              <button
                type="button"
                className="mkt-btn-secondary"
                data-testid="preview-billing-btn"
                onClick={() => navigate('/billing')}
              >
                Open billing desk <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 7. REPORTING AND OPERATIONS */}
      <section id="reporting-operations" className="mkt-section">
        <div className="mkt-container">
          <div className="mkt-grid-2">
            <div>
              <div className="mkt-section-header">
                <h2>Understand what is happening across your restaurant</h2>
                <p>
                  Give owners and managers a clearer view of sales, order activity, payment distribution, branch performance and day-to-day restaurant operations.
                </p>
              </div>

              <div className="mkt-points-list">
                <div className="mkt-point-item">
                  <div className="mkt-point-dot" />
                  <div className="mkt-point-text">
                    Gross revenue and average order value breakdown
                  </div>
                </div>
                <div className="mkt-point-item">
                  <div className="mkt-point-dot" />
                  <div className="mkt-point-text">
                    GST tax reconciliations with GSTR-1 ready outputs
                  </div>
                </div>
                <div className="mkt-point-item">
                  <div className="mkt-point-dot" />
                  <div className="mkt-point-text">
                    Payment distribution analysis across UPI, cards and cash
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="mkt-btn-secondary"
                data-testid="preview-reports-btn"
                onClick={() => navigate('/reports')}
              >
                View operations reporting <ArrowRight size={15} />
              </button>
            </div>

            <div className="mkt-screenshot-card">
              <img
                src="/screenshots/reporting-operations.png"
                alt="Operations and tax reports dashboard in EBIZ RestaurantOS"
                data-testid="reporting-screenshot"
              />
            </div>
          </div>

          {/* Interactive Station Explorer */}
          <div className="mkt-stations-panel">
            <div className="mkt-stations-heading">
              <h3>Live Station Explorer</h3>
              <p>Test the operating workflows across each terminal station directly in your browser.</p>
            </div>

            <div className="mkt-stations-grid">
              <div className="mkt-station-link" onClick={() => navigate('/waiter/orders')} style={{ cursor: 'pointer' }}>
                <span className="mkt-station-title">Floor POS Terminal</span>
                <span className="mkt-station-desc">Take orders, transfer tables and fire KOT tickets.</span>
              </div>

              <div className="mkt-station-link" onClick={() => navigate('/kitchen/live')} style={{ cursor: 'pointer' }}>
                <span className="mkt-station-title">Kitchen Display Station</span>
                <span className="mkt-station-desc">Manage order stages and station work routing.</span>
              </div>

              <div className="mkt-station-link" onClick={() => navigate('/billing')} style={{ cursor: 'pointer' }}>
                <span className="mkt-station-title">Cashier Billing Till</span>
                <span className="mkt-station-desc">Perform split bills, settle payments and print receipts.</span>
              </div>

              <div className="mkt-station-link" onClick={() => navigate('/menu/T-01')} style={{ cursor: 'pointer' }}>
                <span className="mkt-station-title">Customer Table QR</span>
                <span className="mkt-station-desc">Browse dishes, customize items and call staff.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. FINAL CALL TO ACTION */}
      <section className="mkt-cta">
        <div className="mkt-container">
          <div className="mkt-cta-inner">
            <h2>Bring your restaurant operations together</h2>
            <p>
              See how EBIZ RestaurantOS can support your service team, kitchen and billing operations.
            </p>
            <button
              type="button"
              className="mkt-btn-primary"
              data-testid="cta-demo-btn"
              onClick={handleOpenDemo}
            >
              Book a demo
            </button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="mkt-footer">
        <div className="mkt-container">
          <div className="mkt-footer-grid">
            <div className="mkt-footer-brand">
              <EbizTechLogo height={28} theme="dark" variant="vector" showTagline={false} />
              <p>
                Connected restaurant operations platform for dining rooms, kitchen teams and management.
              </p>
            </div>

            <div className="mkt-footer-col">
              <h4>Platform Stations</h4>
              <div className="mkt-footer-links">
                <a href="/waiter/orders">Waiter POS</a>
                <a href="/kitchen/live">Kitchen Display</a>
                <a href="/billing">Cashier Billing</a>
                <a href="/menu/T-01">Digital Table Menu</a>
                <a href="/reports">Reports & Analytics</a>
              </div>
            </div>

            <div className="mkt-footer-col">
              <h4>Documentation & Legal</h4>
              <div className="mkt-footer-links">
                <a
                  href="#privacy"
                  onClick={(e) => {
                    e.preventDefault();
                    setActivePolicyModal('privacy');
                  }}
                >
                  Privacy Policy
                </a>
                <a
                  href="#terms"
                  onClick={(e) => {
                    e.preventDefault();
                    setActivePolicyModal('terms');
                  }}
                >
                  Terms of Service
                </a>
                <a href="/login">Station Login</a>
              </div>
            </div>
          </div>

          <div className="mkt-footer-bottom">
            <span>© 2026 EBIZ Technology Solutions. All rights reserved.</span>
            <span>EBIZ RestaurantOS Managed Edition</span>
          </div>
        </div>
      </footer>

      {/* Book a Demo Modal */}
      {isDemoModalOpen && (
        <div className="mkt-modal-backdrop" onClick={() => setIsDemoModalOpen(false)}>
          <div className="mkt-modal" onClick={(e) => e.stopPropagation()}>
            <div className="mkt-modal-header">
              <h3>Schedule an Operations Demo</h3>
              <button
                type="button"
                className="mkt-modal-close"
                onClick={() => setIsDemoModalOpen(false)}
                aria-label="Close dialog"
              >
                <X size={20} />
              </button>
            </div>

            {demoSubmittedRef ? (
              <div style={{ textAlign: 'center', padding: '24px 0' }}>
                <CheckCircle2 size={44} color="#16a34a" style={{ marginBottom: '12px' }} />
                <h4 style={{ fontSize: '18px', marginBottom: '8px' }}>Demo Request Received</h4>
                <p style={{ fontSize: '14px', marginBottom: '16px' }}>
                  Our hospitality operations team will contact you to confirm the walkthrough.
                </p>
                <div
                  style={{
                    background: 'var(--ebiz-surface)',
                    padding: '12px',
                    borderRadius: '8px',
                    fontSize: '13px',
                    color: 'var(--ebiz-grey)',
                    marginBottom: '20px',
                  }}
                >
                  Reference ID: <strong>{demoSubmittedRef}</strong>
                </div>
                <button
                  type="button"
                  className="mkt-btn-primary"
                  onClick={() => setIsDemoModalOpen(false)}
                  style={{ width: '100%' }}
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                <p className="mkt-modal-desc">
                  Explore how EBIZ RestaurantOS coordinates ordering, kitchen tickets and billing for your restaurant.
                </p>

                <form className="mkt-form" onSubmit={handleDemoSubmit}>
                  <div className="mkt-form-field">
                    <label htmlFor="demo-name">Full Name *</label>
                    <input
                      id="demo-name"
                      type="text"
                      data-testid="demo-name-input"
                      required
                      placeholder="e.g. Rajesh Sharma"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>

                  <div className="mkt-form-field">
                    <label htmlFor="demo-brand">Restaurant / Brand Name *</label>
                    <input
                      id="demo-brand"
                      type="text"
                      data-testid="demo-brand-input"
                      required
                      placeholder="e.g. Sai Hotel"
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                    />
                  </div>

                  <div className="mkt-form-field">
                    <label htmlFor="demo-city">City / Outlet Location *</label>
                    <input
                      id="demo-city"
                      type="text"
                      data-testid="demo-city-input"
                      required
                      placeholder="e.g. Pune, Maharashtra"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                    />
                  </div>

                  <div className="mkt-form-field">
                    <label htmlFor="demo-phone">Mobile Phone Number *</label>
                    <input
                      id="demo-phone"
                      type="tel"
                      data-testid="demo-phone-input"
                      required
                      placeholder="e.g. 98220 12345"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>

                  <div className="mkt-form-field">
                    <label htmlFor="demo-slot">Preferred Walkthrough Time</label>
                    <select
                      id="demo-slot"
                      data-testid="demo-timeslot-select"
                      value={timeSlot}
                      onChange={(e) => setTimeSlot(e.target.value)}
                    >
                      <option value="Morning (10:00 AM - 1:00 PM)">Morning (10:00 AM - 1:00 PM)</option>
                      <option value="Afternoon (2:00 PM - 5:00 PM)">Afternoon (2:00 PM - 5:00 PM)</option>
                      <option value="Evening (6:00 PM - 8:00 PM)">Evening (6:00 PM - 8:00 PM)</option>
                    </select>
                  </div>

                  <div className="mkt-modal-actions">
                    <button
                      type="button"
                      className="mkt-btn-secondary"
                      onClick={() => setIsDemoModalOpen(false)}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="mkt-btn-primary"
                      data-testid="submit-demo-btn"
                    >
                      Confirm Schedule
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {/* Legal Information Modal */}
      {activePolicyModal && (
        <div className="mkt-modal-backdrop" onClick={() => setActivePolicyModal(null)}>
          <div className="mkt-modal" onClick={(e) => e.stopPropagation()}>
            <div className="mkt-modal-header">
              <h3>{activePolicyModal === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}</h3>
              <button
                type="button"
                className="mkt-modal-close"
                onClick={() => setActivePolicyModal(null)}
                aria-label="Close dialog"
              >
                <X size={20} />
              </button>
            </div>
            <div style={{ maxHeight: '350px', overflowY: 'auto', padding: '10px 0', fontSize: '14px', color: 'var(--ebiz-grey)' }}>
              {activePolicyModal === 'privacy' ? (
                <p>
                  EBIZ Technology Solutions handles restaurant guest data, order information, and billing records strictly within tenant boundaries. Operational data remains scoped to each individual restaurant organization.
                </p>
              ) : (
                <p>
                  EBIZ RestaurantOS licenses are governed by standard enterprise service agreements for managed multi-outlet and franchise hospitality operations.
                </p>
              )}
            </div>
            <div className="mkt-modal-actions">
              <button
                type="button"
                className="mkt-btn-primary"
                onClick={() => setActivePolicyModal(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LandingPage;
