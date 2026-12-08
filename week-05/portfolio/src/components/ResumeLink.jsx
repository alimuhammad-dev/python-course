import resumeUrl from "../../assets/resume.pdf?url";

export default function ResumeLink({ className, children, label }) {
  return (
    <a className={className} href={resumeUrl} aria-label={label} download="Ali-Muhammad-Saeed-Resume.pdf">
      {children}
    </a>
  );
}
