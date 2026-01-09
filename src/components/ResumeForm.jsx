import React, { useState } from 'react';

const ResumeForm = () => {
    const [jobDescription, setJobDescription] = useState('');
    const [resumeDetails, setResumeDetails] = useState('');
    const [loading, setLoading] = useState(false);
    const [response, setResponse] = useState(null);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setResponse(null);

        try {
            // Construct the natural language prompt
            const prompt = `I have a job description: "${jobDescription}" and this is my resume details: "${resumeDetails}". Please tailor my resume based on the job description and provide the output as JSON.`;

            const res = await fetch('/webhook/resume', { // Using relative path for proxy to avoid CORS
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    chatInput: prompt,
                }),
            });

            if (!res.ok) {
                throw new Error(`Error: ${res.status} ${res.statusText}`);
            }

            const data = await res.json();
            // Handle n8n common output format or raw json
            // The user says the output is directly in `output` key of the response, or it might be the response itself?
            // "the webhook returns the output json like this : { "output": { ... } }" -> so we want data.output
            if (data.output && typeof data.output === 'object') {
                setResponse(data.output);
            } else if (data.output && typeof data.output === 'string') {
                // If n8n returns stringified JSON
                try {
                    setResponse(JSON.parse(data.output));
                } catch (e) {
                    setResponse(data.output); // Fallback to string
                }
            } else {
                setResponse(data);
            }
        } catch (err) {
            console.error("Webhook Error:", err);
            // For demo, we might want to mock if it fails due to CORS/Tunnel issues, 
            // but let's show the real error first.
            setError(err.message || 'An unexpected error occurred.');
        } finally {
            setLoading(false);
        }
    };

    const renderResume = (data) => {
        if (!data) return null;
        // If data is just a string, display it as text
        if (typeof data === 'string') return <div className="resume-section">{data}</div>;

        return (
            <div className="resume-preview">
                {data.objective && (
                    <div className="resume-section">
                        <h3>Objective</h3>
                        <p>{data.objective}</p>
                    </div>
                )}

                {data.experience && data.experience.length > 0 && (
                    <div className="resume-section">
                        <h3>Experience</h3>
                        {data.experience.map((exp, idx) => (
                            <div key={idx} className="resume-item">
                                <div className="resume-header-row">
                                    <h4>{exp.role} <span>@ {exp.company}</span></h4>
                                    <span className="date">{exp.period}</span>
                                </div>
                                <div className="location">{exp.location}</div>
                                <ul>
                                    {exp.responsibilities && exp.responsibilities.map((r, i) => <li key={i}>{r}</li>)}
                                    {exp.achievements && exp.achievements.map((a, i) => <li key={i}><strong>Achievement:</strong> {a}</li>)}
                                </ul>
                            </div>
                        ))}
                    </div>
                )}

                {data.projects && data.projects.length > 0 && (
                    <div className="resume-section">
                        <h3>Projects</h3>
                        {data.projects.map((proj, idx) => (
                            <div key={idx} className="resume-item">
                                <h4>{proj.name}</h4>
                                <p>{proj.description}</p>
                                <p><strong>Tech:</strong> {proj.technologies?.join(', ')}</p>
                                <p><strong>Impact:</strong> {proj.impact}</p>
                            </div>
                        ))}
                    </div>
                )}

                {data.education && (
                    <div className="resume-section">
                        <h3>Education</h3>
                        <div className="resume-item">
                            <h4>{data.education.degree}</h4>
                            <p>{data.education.institution} | {data.education.graduation}</p>
                            {data.education.gpa && <p>GPA: {data.education.gpa}</p>}
                            {data.education.honors && <p>Honors: {data.education.honors}</p>}
                        </div>
                    </div>
                )}

                {data.skills && (
                    <div className="resume-section">
                        <h3>Skills</h3>
                        <div className="skills-grid">
                            <strong>Languages:</strong> {data.skills.languages?.join(', ')}<br />
                            <strong>Frameworks:</strong> {data.skills.frameworks?.join(', ')}<br />
                            <strong>Tools:</strong> {data.skills.tools?.join(', ')}
                        </div>
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="resume-maker-container">
            <div className="card">
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="jobDescription">Target Job Description</label>
                        <textarea
                            id="jobDescription"
                            placeholder="Paste the job description here..."
                            value={jobDescription}
                            onChange={(e) => setJobDescription(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="resumeDetails">Your Resume Details</label>
                        <textarea
                            id="resumeDetails"
                            placeholder="Paste your current resume content or raw details here..."
                            value={resumeDetails}
                            onChange={(e) => setResumeDetails(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" className="primary-btn" disabled={loading}>
                        {loading ? 'Processing...' : 'Generate Tailored Resume JSON'}
                    </button>
                </form>
            </div>

            {(response || error) && (
                <div className="result-area animate-fade-in">

                    {error && (
                        <div className="status-message status-error">
                            <strong>Failed:</strong> {error}
                            <p style={{ marginTop: '0.5rem', fontSize: '0.8em' }}>
                                Note: Since we are calling a webhook directly from the browser,
                                ensure the webhook server supports CORS or use a proxy.
                            </p>
                        </div>
                    )}

                    {response && (
                        <div className="card resume-card">
                            {renderResume(response)}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default ResumeForm;
