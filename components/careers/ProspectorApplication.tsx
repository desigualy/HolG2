// components/careers/ProspectorApplication.tsx
import React, { useState, useCallback, ReactNode } from 'react';
import { CalmSection, EmotionalCard } from '../ui';
import { useCognitiveLoad } from '../../hooks/cognitive/useCognitiveLoad';
import useVoiceNav from '../../hooks/accessibility/useVoiceNav';
import { useDyslexiaFont } from '../../hooks/accessibility/useDyslexiaFont';
import HealMonitor from '../He@l';
import DogsBodLoader from '../DogsBod-i';

// Local lightweight title helper (no dependency on ../ui)
const GentleTitle: React.FC<{ className?: string; children: ReactNode }> = ({
  className = '',
  children
}) => (
  <h2 className={`text-2xl font-semibold text-gray-800 ${className}`}>
    {children}
  </h2>
);

// Types
type FormField = 'name' | 'email' | 'phone' | 'resume' | 'coverLetter' | 'portfolio';
type FormState = Record<FormField, string>;
type FormError = Partial<Record<FormField, string>>;

export const ProspectorApplication = () => {
  // Cognitive load management
  const { cognitiveLoad, reduceLoad } = useCognitiveLoad();
  const { isDyslexic } = useDyslexiaFont();

  // Form state
  const [formState, setFormState] = useState<FormState>({
    name: '',
    email: '',
    phone: '',
    resume: '',
    coverLetter: '',
    portfolio: ''
  });

  const [errors, setErrors] = useState<FormError>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{ success: boolean; message: string } | null>(null);
  const [portfolioLinks, setPortfolioLinks] = useState<string[]>(['']);

  // Field validation
  const validateField = useCallback((name: FormField, value: string): string => {
    if (!value.trim()) return 'This field is required';

    switch (name) {
      case 'email':
        return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? 'Invalid email format' : '';
      case 'phone':
        return !/^\+?[0-9\s\-()]{7,20}$/.test(value) ? 'Invalid phone number' : '';
      case 'resume':
        return !value ? 'Resume is required' : '';
      default:
        return '';
    }
  }, []);

  // Handlers
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormState(prev => ({ ...prev, [name]: value }));
    reduceLoad(0.1); // Reduce cognitive load on interaction

    // Real-time validation
    if (errors[name as FormField]) {
      setErrors(prev => ({ ...prev, [name]: validateField(name as FormField, value) }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      setFormState(prev => ({ ...prev, resume: file.name }));
      reduceLoad(0.1);
    }
  };

  const handleAddPortfolioLink = () => {
    if (portfolioLinks.length < 5) {
      setPortfolioLinks(prev => [...prev, '']);
    }
  };

  const handleRemovePortfolioLink = (index: number) => {
    if (portfolioLinks.length > 1) {
      setPortfolioLinks(prev => prev.filter((_, i) => i !== index));
    }
  };

  const handlePortfolioChange = (index: number, value: string) => {
    const newLinks = [...portfolioLinks];
    newLinks[index] = value;
    setPortfolioLinks(newLinks);
  };

  const handleReset = () => {
    setFormState({
      name: '',
      email: '',
      phone: '',
      resume: '',
      coverLetter: '',
      portfolio: ''
    });
    setPortfolioLinks(['']);
    setErrors({});
    setSubmitStatus(null);
    reduceLoad(0.3); // Significant load reduction on reset
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();

    // Validate all fields
    const newErrors: FormError = {};
    Object.entries(formState).forEach(([key, value]) => {
      if (key !== 'portfolio') {
        const error = validateField(key as FormField, value);
        if (error) newErrors[key as FormField] = error;
      }
    });

    if (Object.keys(newErrors).length) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      // API simulation
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Success state
      setSubmitStatus({
        success: true,
        message: 'Application received. Our resonance team will contact you soon.'
      });
      reduceLoad(0.5);
    } catch (error) {
      setSubmitStatus({
        success: false,
        message: 'Connection resonance disrupted. Please try again later.'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Voice navigation integration (after handlers are defined to avoid TDZ)
  useVoiceNav({
    commands: [
      { command: 'submit application', callback: () => handleSubmit() },
      { command: 'add portfolio', callback: () => handleAddPortfolioLink() },
      { command: 'clear form', callback: () => handleReset() }
    ]
  } as any);

  return (
    <CalmSection title="Prospector Application Resonance">
      <HealMonitor />
      <DogsBodLoader />

      <GentleTitle className="mb-6">
        Prospector Application Resonance
      </GentleTitle>

      <form
        onSubmit={handleSubmit}
        className={`space-y-6 ${isDyslexic ? 'font-dyslexia' : ''}`}
      >
        {/* Name */}
        <div>
          <label className="block text-lg mb-2">Full Name</label>
          <input
            name="name"
            value={formState.name}
            onChange={handleChange}
            className="w-full p-3 border border-soft-gray rounded-lg focus:ring-2 focus:ring-calm-blue"
            aria-required="true"
          />
          {errors.name && <p className="text-soft-red mt-1">{errors.name}</p>}
        </div>

        {/* Contact Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-lg mb-2">Email Resonance</label>
            <input
              type="email"
              name="email"
              value={formState.email}
              onChange={handleChange}
              className="w-full p-3 border border-soft-gray rounded-lg"
              aria-required="true"
            />
            {errors.email && <p className="text-soft-red mt-1">{errors.email}</p>}
          </div>

          <div>
            <label className="block text-lg mb-2">Phone Vibration</label>
            <input
              type="tel"
              name="phone"
              value={formState.phone}
              onChange={handleChange}
              className="w-full p-3 border border-soft-gray rounded-lg"
              placeholder="Optional"
            />
            {errors.phone && <p className="text-soft-red mt-1">{errors.phone}</p>}
          </div>
        </div>

        {/* Resume */}
        <div>
          <label className="block text-lg mb-2">Resume Attunement</label>
          <div className="flex items-center">
            <label className="flex-1 p-3 border border-soft-gray rounded-lg cursor-pointer bg-soft-white">
              <input
                type="file"
                name="resume"
                onChange={handleFileChange}
                className="hidden"
                accept=".pdf,.doc,.docx"
              />
              <span className={formState.resume ? 'text-calm-blue' : 'text-soft-gray'}>
                {formState.resume || 'Choose file (PDF/DOC)'}
              </span>
            </label>
          </div>
          {errors.resume && <p className="text-soft-red mt-1">{errors.resume}</p>}
        </div>

        {/* Cover Letter */}
        <div>
          <label className="block text-lg mb-2">Cover Letter Resonance</label>
          <textarea
            name="coverLetter"
            value={formState.coverLetter}
            onChange={handleChange}
            rows={5}
            className="w-full p-3 border border-soft-gray rounded-lg"
            aria-required="true"
          />
          {errors.coverLetter && <p className="text-soft-red mt-1">{errors.coverLetter}</p>}
        </div>

        {/* Portfolio Links */}
        <div>
          <label className="block text-lg mb-2">Portfolio Echoes</label>
          {portfolioLinks.map((link, index) => (
            <div key={index} className="flex mb-2">
              <input
                type="url"
                value={link}
                onChange={(e) => handlePortfolioChange(index, e.target.value)}
                placeholder={`Portfolio link #${index + 1}`}
                className="flex-1 p-3 border border-soft-gray rounded-lg mr-2"
              />
              {portfolioLinks.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemovePortfolioLink(index)}
                  className="p-3 bg-soft-red text-white rounded-lg"
                  aria-label="Remove portfolio link"
                >
                  Remove
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={handleAddPortfolioLink}
            className="mt-2 p-2 bg-calm-green text-white rounded-lg"
            disabled={portfolioLinks.length >= 5}
          >
            Add Another Resonance
          </button>
        </div>

        {/* Form Actions */}
        <div className="flex flex-wrap gap-4 pt-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className={`px-6 py-3 rounded-lg ${
              isSubmitting
                ? 'bg-soft-gray'
                : 'bg-calm-blue hover:bg-calm-blue-dark text-white'
            }`}
          >
            {isSubmitting ? 'Harmonizing...' : 'Submit Resonance'}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="px-6 py-3 border border-soft-gray rounded-lg hover:bg-soft-white"
          >
            Clear Resonance Field
          </button>
        </div>
      </form>

      {/* Submission Status */}
      {submitStatus && (
        <EmotionalCard className="mt-6">
          <p className="text-lg">{submitStatus.message}</p>
          {submitStatus.success && (
            <button
              onClick={handleReset}
              className="mt-4 px-4 py-2 bg-calm-blue text-white rounded-lg"
            >
              Create New Resonance
            </button>
          )}
        </EmotionalCard>
      )}

      {/* Cognitive Load Warning */}
      {cognitiveLoad > 0.7 && (
        <div className="mt-6 p-4 bg-soft-yellow rounded-lg">
          <p className="font-semibold">Resonance Warning</p>
          <p>
            Your cognitive load is high ({Math.round(cognitiveLoad * 100)}%). Consider
            taking a break before continuing.
          </p>
        </div>
      )}
    </CalmSection>
  );
};

export default function AutoStubComponent() { return null; }
