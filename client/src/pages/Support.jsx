export default function Support() {
  const faqs = [
    ["How can I book a flight?", "Go to Search Flights, select your journey and follow the booking process."],
    ["How can I cancel a booking?", "Open My Bookings and select the cancellation option."],
    ["How can I check my booking status?", "Visit the My Bookings section to check your booking information."],
  ];

  return (
    <>
      <section className="card">
        <h2>Frequently Asked Questions</h2>
        <div className="faq-list">
          {faqs.map(([q, a]) => (
            <div className="faq-item" key={q}>
              <h3>{q}</h3>
              <p>{a}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>Contact Support</h2>
        <form className="form-stack" onSubmit={(e) => e.preventDefault()}>
          <div className="form-group"><label htmlFor="subject">Subject</label><input type="text" id="subject" required /></div>
          <div className="form-group"><label htmlFor="support-email">Email</label><input type="email" id="support-email" required /></div>
          <div className="form-group"><label htmlFor="message">Your Message</label><textarea id="message" rows="5" required /></div>
          <div className="action-row"><button type="submit">Submit Request</button></div>
        </form>
      </section>
    </>
  );
}