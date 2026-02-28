import React, { useState, useEffect } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import {
    TopBar,
    ContextHeader,
    PageShell,
    Card,
    Button,
    TextArea,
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

type StepPageProps = {
    stepId: string;
};

export const StepPage: React.FC<StepPageProps> = ({ stepId }) => {
    const navigate = useNavigate();

    const stepIndex = STEPS.findIndex((s) => s.id === stepId);
    const step = STEPS[stepIndex];

    // If wrong URL, go to first step
    if (!step) {
        return <Navigate to="/rb/01-problem" replace />;
    }

    // Enforce no skipping
    useEffect(() => {
        for (let i = 0; i < stepIndex; i++) {
            const pastArtifact = localStorage.getItem(`rb_step_${i + 1}_artifact`);
            if (!pastArtifact || pastArtifact.trim() === "") {
                navigate(STEPS[i].path, { replace: true });
                break;
            }
        }
    }, [stepIndex, navigate]);

    const [proof, setProof] = useState<ProofState>(initialProof);
    const [artifact, setArtifact] = useState<string>("");
    const [promptValue, setPromptValue] = useState<string>(
        `Build the ${step.title} for the AI Resume Builder project matching exactly to the requirements. Use best practices.`
    );

    const stepNumber = stepIndex + 1;
    const storageKey = `rb_step_${stepNumber}_artifact`;

    // Load artifact on mount
    useEffect(() => {
        const saved = localStorage.getItem(storageKey);
        if (saved) {
            setArtifact(saved);
        } else {
            setArtifact("");
        }
    }, [storageKey]);

    const handleArtifactChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const val = e.target.value;
        setArtifact(val);
        localStorage.setItem(storageKey, val); // save on type
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(promptValue).then(() => {
            alert("Copied to clipboard!");
        });
    };

    const isNextDisabled = !artifact || artifact.trim() === "";

    const handleNext = () => {
        if (isNextDisabled) return;
        if (stepIndex === STEPS.length - 1) {
            navigate("/rb/proof");
        } else {
            navigate(STEPS[stepIndex + 1].path);
        }
    };

    return (
        <div className="kn-app">
            <TopBar
                projectName="AI Resume Builder"
                centerText={`Project 3 — Step ${stepNumber} of ${STEPS.length}`}
                status={isNextDisabled ? "in-progress" : "shipped"}
            />

            <ContextHeader
                title={step.title}
                subtitle={`Execute the ${step.title.toLowerCase()} phase of the build track.`}
            />

            <PageShell
                primary={
                    <div className="kn-stack kn-stack--24">
                        <Card>
                            <div className="kn-stack kn-stack--24">
                                <div>
                                    <h2 className="kn-heading-secondary">Primary Workspace</h2>
                                    <p className="kn-body">
                                        Upload your output artifact here. This is required to unlock the next step.
                                    </p>
                                </div>
                                <TextArea
                                    rows={10}
                                    placeholder={`Paste your ${step.title} artifact, Lovable URL, or completion proof here...`}
                                    value={artifact}
                                    onChange={handleArtifactChange}
                                />
                            </div>
                        </Card>

                        <div style={{ display: "flex", justifyContent: "flex-end" }}>
                            <Button onClick={handleNext} disabled={isNextDisabled}>
                                {stepIndex === STEPS.length - 1 ? "Go to Proof Page" : "Next Step"}
                            </Button>
                        </div>
                    </div>
                }
                secondary={
                    <Card>
                        <div className="kn-stack kn-stack--24">
                            <section className="kn-stack kn-stack--16">
                                <h3 className="kn-heading-tertiary">Build Context</h3>
                                <p className="kn-body-small">
                                    Use this prompt with Lovable or your preferred AI builder.
                                </p>
                            </section>

                            <section className="kn-stack kn-stack--16">
                                <label className="kn-label">Copy This Into Lovable</label>
                                <TextArea
                                    rows={4}
                                    value={promptValue}
                                    onChange={(e) => setPromptValue(e.target.value)}
                                />
                            </section>

                            <section className="kn-button-row">
                                <Button type="button" onClick={handleCopy}>
                                    Copy
                                </Button>
                                <Button type="button" variant="secondary">
                                    Build in Lovable
                                </Button>
                            </section>

                            <div style={{ padding: "8px 0", borderTop: "1px solid var(--kn-border)" }} />

                            <section className="kn-button-row">
                                <Button type="button" variant="secondary">
                                    It Worked
                                </Button>
                                <Button type="button" variant="secondary" className="error-btn">
                                    Error
                                </Button>
                                <Button type="button" variant="secondary">
                                    Add Screenshot
                                </Button>
                            </section>
                        </div>
                    </Card>
                }
            />

            <ProofFooter proof={proof} onChange={setProof} />
        </div>
    );
};
