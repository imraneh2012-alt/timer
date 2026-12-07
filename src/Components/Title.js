import '../Style/Title.css';

export default function Title() {
    const text = "Timer"
    return (
        <h1 className="title" aria-label={text}>
        {text.split("").map((ch, i) => (
            <span key={i} className="letter" style={{ "--i": i }} aria-hidden="true">
            {ch}
            </span>
        ))}
        </h1>
    );
}