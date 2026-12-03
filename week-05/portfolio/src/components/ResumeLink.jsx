import resumeUrl from "../../assets/resume.pdf?url";

export default function ResumeLink({ className, children }) {
  return (
    <a className={className} href={resumeUrl} download="Ali-Muhammad-Saeed-Resume.pdf">
      {children}
    </a>
  );
}
