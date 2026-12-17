export default function Settings() {
  return (
    <>
      <section className="card">
        <h2>Change Password</h2>
        <form className="form-stack" onSubmit={(e) => e.preventDefault()}>
          <div className="form-group"><label htmlFor="oldpassword">Current Password</label><input type="password" id="oldpassword" required /></div>
          <div className="form-group"><label htmlFor="newpassword">New Password</label><input type="password" id="newpassword" required /></div>
          <div className="form-group"><label htmlFor="confirmpassword">Confirm Password</label><input type="password" id="confirmpassword" required /></div>
          <div className="action-row"><button type="submit">Update Password</button></div>
        </form>
      </section>
      <section className="card">
        <h2>Notification Preferences</h2>
        <form className="form-stack" onSubmit={(e) => e.preventDefault()}>
          <div className="choice-list">
            <div className="choice-item"><input type="checkbox" id="email" defaultChecked /><label htmlFor="email">Email Notifications</label></div>
            <div className="choice-item"><input type="checkbox" id="sms" /><label htmlFor="sms">SMS Notifications</label></div>
            <div className="choice-item"><input type="checkbox" id="flightupdates" defaultChecked /><label htmlFor="flightupdates">Flight Updates</label></div>
          </div>
          <div className="action-row"><button type="submit">Save Settings</button></div>
        </form>
      </section>
    </>
  );
}