import Card from "@/components/Card/Card";
import { FiDownload } from "react-icons/fi";
import "./Resume.css"

const RESUME_URL =
    "https://docs.google.com/document/d/e/2PACX-1vTTlaxrMVNcplEfSsGD3MujDUcHFJvqu9g7P5NqwVOronFvi2gRVKr6QCIWtTodwv3hX2VaJSofuXqh/pub";

// Google Doc ID of "aebel-shajan-cv-website" (shared as anyone-with-link viewer),
// used to export the latest version as a PDF download.
const RESUME_DOC_ID = "1Z0NZhSOr8ozSKpnLhc3SZAyo-8H4ha0jgC6qsX2-o6s";

const Resume = () => {
    return (
        <section id="resume">
            <Card id="resume-title">
                <h1>Resume</h1>
                <a
                    id="resume-download"
                    href={`https://docs.google.com/document/d/${RESUME_DOC_ID}/export?format=pdf`}
                    download="Aebel-Shajan-CV.pdf"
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