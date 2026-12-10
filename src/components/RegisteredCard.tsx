type Props = {
  firstName: string;
  email: string;
};

export default function RegisteredCard({ firstName, email }: Props) {
  return (
    <div className="card done" id="register">
      <div className="ok" style={{ display: "block" }} role="status">
        <svg className="tick" viewBox="0 0 84 84">
          <circle cx="42" cy="42" r="40" />
          <path d="M26 43l11 11 21-23" />
        </svg>
        <h3>Welcome back, {firstName}.</h3>
        <p>
          You’re signed in as {email}. Scroll down and play the video — you’re
          all set on this device.
        </p>
      </div>
    </div>
  );
}
