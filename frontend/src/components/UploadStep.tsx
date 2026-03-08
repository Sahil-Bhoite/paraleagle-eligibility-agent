import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from './Card';
import FileUpload from './FileUpload';
import TextArea from './TextArea';
import Button from './Button';
import { Upload, FileText, Briefcase, ArrowRight, DollarSign, MapPin } from 'lucide-react';

interface UploadStepProps {
  onComplete: (resumeFile: File | null, jobDescription: string, salary: string, location: string) => void;
}

const UploadStep: React.FC<UploadStepProps> = ({ onComplete }) => {
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [salary, setSalary] = useState('180000');
  const [location, setLocation] = useState('San Francisco, CA');
  const [errors, setErrors] = useState<{ resume?: string; jobDescription?: string; salary?: string; location?: string }>({});

  const handleResumeFileSelect = (file: File) => {
    setResumeFile(file);
  };

  const validateForm = () => {
    const newErrors: { resume?: string; jobDescription?: string; salary?: string; location?: string } = {};

    if (!resumeFile) {
      newErrors.resume = 'Please upload your resume (PDF)';
    }
    if (!jobDescription.trim()) {
      newErrors.jobDescription = 'Please enter the job description';
    }
    if (!salary.trim()) {
      newErrors.salary = 'Please enter the offered salary';
    }
    if (!location.trim()) {
      newErrors.location = 'Please enter the job location';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      onComplete(resumeFile, jobDescription, salary, location);
    }
  };

  return (
    <div className="animate-fade-in">
      <Card className="max-w-7xl mx-auto">
        <CardHeader className="text-center pb-6">
          <CardTitle className="text-2xl">Upload Candidate Profile</CardTitle>
          <CardDescription className="text-base">
            Provide the resume (PDF) and job details for Visa Eligibility Analysis
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* LEFT: Resume Section */}
            <div className="flex flex-col h-full">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2.5 bg-primary-500/20 rounded-xl">
                  <FileText className="h-5 w-5 text-primary-400" />
                </div>
                <h3 className="font-semibold text-white text-lg">Candidate Resume (PDF)</h3>
              </div>
              <div className="flex-1 mt-14 h-[300px]">
                <FileUpload
                  label=""
                  hint="Upload candidate resume in PDF format"
                  accept=".pdf"
                  onFileSelect={handleResumeFileSelect}
                  error={errors.resume}
                />
              </div>
            </div>

            {/* RIGHT: Job Details Section */}
            <div className="flex flex-col h-full space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-blue-500/20 rounded-xl">
                  <Briefcase className="h-5 w-5 text-blue-400" />
                </div>
                <h3 className="font-semibold text-white text-lg">Job Details</h3>
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2 text-sm font-medium text-neutral-300">
                    <DollarSign className="w-4 h-4 text-green-400" /> Offered Salary
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-neutral-400 font-medium">$</span>
                    </div>
                    <input
                      type="number"
                      className="w-full bg-neutral-800 border border-neutral-700 rounded-lg pl-8 p-3 text-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none transition-all"
                      placeholder="180000"
                      value={salary}
                      onChange={(e) => setSalary(e.target.value)}
                      min="0"
                    />
                  </div>
                  {errors.salary && <p className="text-red-400 text-xs mt-1">{errors.salary}</p>}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2 text-sm font-medium text-neutral-300">
                    <MapPin className="w-4 h-4 text-red-400" /> Job Location
                  </div>
                  <input
                    type="text"
                    className="w-full bg-neutral-800 border border-neutral-700 rounded-lg p-3 text-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none transition-all"
                    placeholder="e.g. San Francisco, CA"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                  {errors.location && <p className="text-red-400 text-xs mt-1">{errors.location}</p>}
                </div>
              </div>

              <div className="flex-1">
                <TextArea
                  label="Job Description"
                  placeholder="Paste the full job description here..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  error={errors.jobDescription}
                  className="h-[200px] resize-none mt-2"
                />
              </div>
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex justify-end pt-6">
          <Button
            onClick={handleSubmit}
            icon={<ArrowRight className="h-4 w-4" />}
            iconPosition="right"
            glow
            size="lg"
          >
            Run Gap Analysis
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default UploadStep;
