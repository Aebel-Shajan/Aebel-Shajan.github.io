import Card from "@/components/Card/Card";
import { FiDownload } from "react-icons/fi";
import "./Resume.css"

const RESUME_URL =
    "https://docs.google.com/document/d/e/2PACX-1vTTlaxrMVNcplEfSsGD3MujDUcHFJvqu9g7P5NqwVOronFvi2gRVKr6QCIWtTodwv3hX2VaJSofuXqh/pub";

const Resume = () => {
    return (
        <section id="resume">
            <Card id="resume-title">
                <h1>Resume</h1>
                <a
                    id="resume-download"
                    href={`${RESUME_URL}?output=pdf`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Download resume as PDF"
                    title="Download PDF"
                >
                    <FiDownload />
                </a>
            </Card>
            <Card id="resume-card">
                <iframe
                    id="resume-embed"
                    src={`${RESUME_URL}?embedded=true`}
                ></iframe>
            </Card>

        </section>
    );
}

export default Resume;