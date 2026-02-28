import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    TopBar,
    ContextHeader,
    PageShell,
    Card,
    Button,
    Input,
    ProofFooter,
    type ProofState,
} from "../design-system";
import { STEPS } from "../data/steps";

const initialProof: ProofState = {
    ui: { checked: false, note: "" },
    logic: { checked: false, note: "" },
    test: { checked: false, note: "" },
    deploy: { checked: false, note: "" },
};

export const ProofPage: React.FC = () => {
    const navigate = useNavigate();
    const [proof, setProof] = useState<ProofState>(initialProof);

    const [lovableLink, setLovableLink] = useState("");
    const [githubLink, setGithubLink] = useState("");
    const [deployLink, setDeployLink] = useState("");

    const [stepStatuses, setStepStatuses] = useState<boolean[]>(Array(8).fill(false));

    // Check which steps are completed
    useEffect(() => {
        const statuses = STEPS.map((_, index) => {
            const artifact = localStorage.getItem(`rb_step_${index + 1}_artifact`);
            return artifact && artifact.trim() !== "" ? true : false;
        });
        setStepStatuses(statuses);

        const firstIncompleteIndex = statuses.findIndex((status) => !status);
        if (firstIncompleteIndex !== -1) {
            navigate(STEPS[firstIncompleteIndex].path, { replace: true });
        }
    }, [navigate]);

    const handleCopySubmission = () => {
        let summary = "AI Resume Builder — Build Track Submission\\n\\n";
        summary += "Status:\\n";
        STEPS.forEach((step, index) => {
            summary += `- Step ${index + 1} (${step.title}): ${stepStatuses[index] ? "✅ Done" : "❌ Missing"}\\n`;
        });
        summary += "\\nLinks:\\n";
        summary += `- Lovable: ${lovableLink || "N/A"}\\n`;
        summary += `- GitHub: ${githubLink || "N/A"}\\n`;
        summary += `- Deploy: ${deployLink || "N/A"}\\n`;

        navigator.clipboard.writeText(summary).then(() => {
            alert("Final submission copied to clipboard!");
        });
    };

    return (
        <div className="kn-app">
            <TopBar
                projectName="AI Resume Builder"
                centerText="Final Review"
                status="shipped"
            />

            <ContextHeader
                title="Proof of Work"
                subtitle="Finalize your Build Track submission for the AI Resume Builder."
            />

            <PageShell
                primary={
                    <div className="kn-stack kn-stack--24">
                        <Card>
                            <div className="kn-stack kn-stack--24">
                                <h2 className="kn-heading-secondary">8-Step Status</h2>
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                                    {STEPS.map((step, index) => (
                                        <div
                                            key={step.id}
                                            style={{
                                                padding: "16px",
                                                backgroundColor: "var(--kn-muted)",
                                                borderRadius: "var(--kn-radius-md)",
                                                display: "flex",
                                                alignItems: "center",
                                                gap: "12px",
                                            }}
                                        >
                                            <div
                                                style={{
                                                    width: "24px",
                                                    height: "24px",
                                                    borderRadius: "50%",
                                                    backgroundColor: stepStatuses[index] ? "var(--kn-success)" : "var(--kn-border)",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    color: "#fff",
                                                    fontSize: "12px",
                                                }}
                                            >
                                                {stepStatuses[index] ? "✓" : "!"}
                                            </div>
                                            <div className="kn-body-small" style={{ color: "var(--kn-text-primary)" }}>
                                                Step {index + 1}: {step.title}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </Card>

                        <Card>
                            <div className="kn-stack kn-stack--24">
                                <h2 className="kn-heading-secondary">Final Submission Links</h2>

                                <section className="kn-stack kn-stack--16">
                                    <label className="kn-label">Lovable Link</label>
                                    <Input
                                        placeholder="https://lovable.dev/projects/..."
                                        value={lovableLink}
                                        onChange={(e) => setLovableLink(e.target.value)}
                                    />
                                </section>

                                <section className="kn-stack kn-stack--16">
                                    <label className="kn-label">GitHub Link</label>
                                    <Input
                                        placeholder="https://github.com/yourusername/ai-resume-builder"
                                        value={githubLink}
                                        onChange={(e) => setGithubLink(e.target.value)}
                                    />
                                </section>

                                <section className="kn-stack kn-stack--16">
                                    <label className="kn-label">Deploy Link</label>
                                    <Input
                                        placeholder="https://your-app.vercel.app"
                                        value={deployLink}
                                        onChange={(e) => setDeployLink(e.target.value)}
                                    />
                                </section>

                                <div className="kn-button-row" style={{ marginTop: "8px" }}>
                                    <Button onClick={handleCopySubmission}>Copy Final Submission</Button>
                                </div>
                            </div>
                        </Card>
                    </div>
                }
                secondary={
                    <Card>
                        <div className="kn-stack kn-stack--24">
                            <section className="kn-stack kn-stack--16">
                                <h3 className="kn-heading-tertiary">Review Guide</h3>
                                <p className="kn-body-small">
                                    Make sure all 8 steps are completed. If any step shows an exclamation mark, go back and provide the artifact.
                                </p>
                                <div className="kn-button-row">
                                    <Button variant="secondary" onClick={() => navigate("/rb/01-problem")}>
                                        Back to First Step
                                    </Button>
                                </div>
                            </section>
                        </div>
                    </Card>
                }
            />

            <ProofFooter proof={proof} onChange={setProof} />
        </div>
    );
};
