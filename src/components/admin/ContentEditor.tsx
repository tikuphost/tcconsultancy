import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { mediaApi } from '../../services/api';
import {
  Save,
  CheckCircle,
  Eye,
  EyeOff,
  Upload,
  Image as ImageIcon,
  Plus,
  Trash2,
  X,
  Sparkles,
  RefreshCw,
  AlertCircle,
  Compass,
  Building,
  Building2,
  FileText,
  HelpCircle,
  Users,
  Layers,
  ChevronDown,
  ExternalLink,
  Sliders,
  Check,
  Calendar,
  Tag
} from 'lucide-react';

export type ContentStructureType =
  | 'hero'
  | 'service-card'
  | 'project-entry'
  | 'impact-metric'
  | 'faq-item'
  | 'team-member'
  | 'client-entry'
  | 'article-post'
  | 'cta-banner'
  | 'generic-section';

export interface FieldDefinition {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'rich-text' | 'image' | 'toggle' | 'select' | 'number' | 'list';
  placeholder?: string;
  description?: string;
  options?: { label: string; value: string }[];
  required?: boolean;
}

export interface StructureSchema {
  type: ContentStructureType;
  title: string;
  description: string;
  icon: any;
  fields: FieldDefinition[];
  defaultValues: Record<string, any>;
}

export const STRUCTURE_SCHEMAS: Record<ContentStructureType, StructureSchema> = {
  hero: {
    type: 'hero',
    title: 'Hero Master Section',
    description: 'Top photographic masthead with headline, mission subtitle, dual CTAs, and background image.',
    icon: Sliders,
    fields: [
      { key: 'badgeText', label: 'Eyebrow / Badge Label', type: 'text', placeholder: 'e.g. ENGINEERING EXCELLENCE SINCE 2017', required: true },
      { key: 'title', label: 'Main Headline', type: 'text', placeholder: 'ADDING VALUE THROUGH PROFESSIONAL ENGINEERING', required: true },
      { key: 'subtitle', label: 'Supporting Mission Paragraph', type: 'textarea', placeholder: 'A comprehensive engineering consulting firm...', required: true },
      { key: 'imageUrl', label: 'Photographic Background Image', type: 'image', placeholder: 'https://images.unsplash.com/...', description: 'High-resolution dusk or engineering photography (1920x1080+).' },
      { key: 'ctaText', label: 'Primary Button Label', type: 'text', placeholder: 'OUR SERVICES' },
      { key: 'ctaLink', label: 'Primary Button Link', type: 'text', placeholder: '/services' },
      { key: 'secondaryCtaText', label: 'Secondary Button Label', type: 'text', placeholder: 'VIEW PROJECTS' },
      { key: 'secondaryCtaLink', label: 'Secondary Button Link', type: 'text', placeholder: '/projects' },
      { key: 'enabled', label: 'Section Published & Visible', type: 'toggle', description: 'Enable to display on public website.' }
    ],
    defaultValues: {
      badgeText: 'ENGINEERING EXCELLENCE SINCE 2017',
      title: 'ADDING VALUE THROUGH PROFESSIONAL ENGINEERING',
      subtitle: 'A comprehensive engineering consulting firm delivering design, project management, and commercial management services across the Middle East.',
      imageUrl: 'https://images.unsplash.com/photo-1545558014-8692077e9b5c?auto=format&fit=crop&w=2000&q=85',
      ctaText: 'OUR SERVICES',
      ctaLink: '/services',
      secondaryCtaText: 'VIEW PROJECTS',
      secondaryCtaLink: '/projects',
      enabled: true
    }
  },
  'service-card': {
    type: 'service-card',
    title: 'Service Discipline & Workflow',
    description: 'Engineering practice pillar with stage deliverables and statutory certifications.',
    icon: Compass,
    fields: [
      { key: 'title', label: 'Service Discipline Title', type: 'text', placeholder: 'Design Consultancy — Architectural & MEP Works', required: true },
      { key: 'slug', label: 'URL Slug', type: 'text', placeholder: 'design-consultancy', required: true },
      {
        key: 'iconName',
        label: 'Discipline Icon',
        type: 'select',
        options: [
          { label: 'Building (Architectural / High-Rise)', value: 'Building2' },
          { label: 'Compass (Project Management)', value: 'Compass' },
          { label: 'Calculator (Commercial / QS)', value: 'Calculator' },
          { label: 'Zap (Structural & MEP)', value: 'Zap' },
          { label: 'Ruler (Quantity Surveying)', value: 'Ruler' },
          { label: 'ShieldCheck (Sustainability & QA)', value: 'ShieldCheck' }
        ]
      },
      { key: 'shortDesc', label: 'Discipline Overview Scope', type: 'textarea', placeholder: 'Comprehensive architectural, structural, and electro-mechanical engineering...' },
      { key: 'deliverablePoints', label: 'Key Deliverables & Accreditations (List)', type: 'list', placeholder: 'Enter deliverable and press add...' },
      { key: 'isFeatured', label: 'Feature on Homepage Expertise Strip', type: 'toggle' },
      { key: 'enabled', label: 'Active on Services Catalog', type: 'toggle' }
    ],
    defaultValues: {
      title: 'Commercial Management & Quantity Surveying',
      slug: 'commercial-management',
      iconName: 'Calculator',
      shortDesc: 'RICS and AACEI standard cost planning, value engineering, tender packaging, interim valuations, and final account agreement.',
      deliverablePoints: [
        'Benchmark cost models based on 250+ GCC projects',
        'POMI / CESMM standard Bills of Quantities (BOQ)',
        'Monthly interim payment certificates & site audits',
        'FIDIC variation pricing and claims mitigation'
      ],
      isFeatured: true,
      enabled: true
    }
  },
  'project-entry': {
    type: 'project-entry',
    title: 'Landmark Project Assignment',
    description: 'Delivered landmark portfolio assignment with value, location, and consultant credits.',
    icon: Building2,
    fields: [
      { key: 'name', label: 'Project Landmark Title', type: 'text', placeholder: '101 Marina, Dubai', required: true },
      { key: 'service', label: 'Consultancy Service Rendered', type: 'text', placeholder: 'Cost Advice / Quantity Surveying', required: true },
      { key: 'client', label: 'Client / Commissioning Authority', type: 'text', placeholder: 'Sheffield Real Estate', required: true },
      { key: 'consultant', label: 'Lead Consultant Consortia', type: 'text', placeholder: 'National Engineering Bureau', required: true },
      { key: 'value', label: 'Project Capital Value (AED)', type: 'text', placeholder: 'AED 459,000,000.00', required: true },
      { key: 'location', label: 'Geographical Location', type: 'text', placeholder: 'Dubai Marina, UAE', required: true },
      {
        key: 'category',
        label: 'Sector Category',
        type: 'select',
        options: [
          { label: 'Commercial', value: 'Commercial' },
          { label: 'Real Estate & Development', value: 'Real Estate & Development' },
          { label: 'Hospitality', value: 'Hospitality' },
          { label: 'Education', value: 'Education' },
          { label: 'Government', value: 'Government' },
          { label: 'Industrial & Energy', value: 'Industrial' }
        ]
      },
      {
        key: 'status',
        label: 'Delivery Status',
        type: 'select',
        options: [
          { label: 'Completed Assignment', value: 'completed' },
          { label: 'Currently in Progress', value: 'in_progress' }
        ]
      },
      { key: 'image', label: 'High-Res Project Photograph', type: 'image', placeholder: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c...' },
      { key: 'year', label: 'Completion Year', type: 'text', placeholder: '2023' },
      { key: 'description', label: 'Engineering Scope & Methodology', type: 'textarea', placeholder: 'Towering supertall skyscraper requiring comprehensive bill of quantities...' },
      { key: 'isFeatured', label: 'Featured on Homepage Landmark Showcase', type: 'toggle' }
    ],
    defaultValues: {
      name: 'Sharjah Maritime Museum',
      service: 'Cost Consultancy',
      client: "HH The Ruler's Office, Sharjah",
      consultant: 'AECOM (Cansult Maunsell Limited)',
      value: 'AED 45,000,000.00',
      location: 'Al Khan, Sharjah, UAE',
      category: 'Government',
      status: 'completed',
      image: 'https://images.unsplash.com/photo-1518998053901-5348d3961a04?auto=format&fit=crop&w=800&q=80',
      year: '2021',
      description: 'Prestige maritime cultural landmark constructed with climate-controlled exhibition halls, heavy marine waterproofing, and detailed heritage finishing works.',
      isFeatured: true
    }
  },
  'impact-metric': {
    type: 'impact-metric',
    title: 'Performance KPI & Impact Metric',
    description: 'Measurable metric rendered in the homepage impact statistics band.',
    icon: Sparkles,
    fields: [
      { key: 'statNumber', label: 'Metric Statistic Number', type: 'text', placeholder: 'AED 2.5B+', required: true },
      { key: 'label', label: 'Headline Label', type: 'text', placeholder: 'Capital Portfolio Managed', required: true },
      { key: 'description', label: 'Supporting Context', type: 'textarea', placeholder: 'Independent quantity surveying and cost advice across GCC landmark towers.' },
      { key: 'order', label: 'Display Order (1-4)', type: 'number', placeholder: '1' }
    ],
    defaultValues: {
      statNumber: 'AED 2.5B+',
      label: 'Delivered Project Value',
      description: 'Chartered commercial governance across high-rise, infrastructure, and institutional assets.',
      order: 1
    }
  },
  'faq-item': {
    type: 'faq-item',
    title: 'FAQ Knowledge Item',
    description: 'Frequently asked technical inquiry covering FIDIC contracts, fees, or QA.',
    icon: HelpCircle,
    fields: [
      {
        key: 'category',
        label: 'Subject Classification',
        type: 'select',
        options: [
          { label: 'Contracts & FIDIC', value: 'contracts' },
          { label: 'Cost & Estimating', value: 'cost' },
          { label: 'Authority Approvals', value: 'compliance' },
          { label: 'Site Supervision', value: 'supervision' }
        ]
      },
      { key: 'question', label: 'Question', type: 'text', placeholder: 'Which standard forms of building contracts does TC Consultancy administer?', required: true },
      { key: 'answer', label: 'Detailed Engineering Answer', type: 'textarea', placeholder: 'TC Consultancy specializes in the administration of FIDIC...', required: true },
      { key: 'points', label: 'Specific Highlights / Bullet Points', type: 'list', placeholder: 'Add key point...' }
    ],
    defaultValues: {
      category: 'contracts',
      question: 'Which FIDIC contract models are supported?',
      answer: 'Our chartered surveyors administer the complete FIDIC Suite of Contracts including the Red, Yellow, and Silver books.',
      points: ['FIDIC Red Book (Construction)', 'FIDIC Yellow Book (Plant & Design-Build)', 'FIDIC White Book (Client / Consultant)']
    }
  },
  'team-member': {
    type: 'team-member',
    title: 'Executive Leadership Member',
    description: 'Director profile card with credentials, photo, and biographical background.',
    icon: Users,
    fields: [
      { key: 'name', label: 'Consultant / Director Name', type: 'text', placeholder: 'Eng. Tariq Al-Mansoor', required: true },
      { key: 'role', label: 'Executive Role Title', type: 'text', placeholder: 'Managing Director & Chartered Surveyor', required: true },
      { key: 'credentials', label: 'Professional Accreditations', type: 'text', placeholder: 'BSc Civil Eng., MRICS, CEng' },
      { key: 'image', label: 'Profile Portrait Photograph', type: 'image', placeholder: 'https://images.unsplash.com/...' },
      { key: 'bio', label: 'Biographical Summary', type: 'textarea', placeholder: 'Over 28 years directing multidisciplinary engineering teams across GCC megaprojects...' }
    ],
    defaultValues: {
      name: 'Eng. Tariq Al-Mansoor',
      role: 'Managing Director & Chartered Surveyor',
      credentials: 'BSc Civil Eng., MRICS, Chartered Project Professional',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
      bio: 'Over 28 years directing multidisciplinary engineering teams across GCC megaprojects, specialized in FIDIC contract arbitration and commercial feasibility.'
    }
  },
  'client-entry': {
    type: 'client-entry',
    title: 'Client & Stakeholder Partner',
    description: 'Institutional client or government authority entry.',
    icon: Building,
    fields: [
      { key: 'name', label: 'Client / Authority Name', type: 'text', placeholder: "HH The Ruler's Office, Sharjah", required: true },
      {
        key: 'sector',
        label: 'Industry Sector',
        type: 'select',
        options: [
          { label: 'Government & Authorities', value: 'Government & Authorities' },
          { label: 'Hospitality', value: 'Hospitality' },
          { label: 'Education', value: 'Education' },
          { label: 'Industrial & Energy', value: 'Industrial & Energy' },
          { label: 'Real Estate & Development', value: 'Real Estate & Development' }
        ]
      },
      { key: 'country', label: 'Country', type: 'text', placeholder: 'UAE' },
      { key: 'projectsCount', label: 'Number of Delivered Projects', type: 'number', placeholder: '4' },
      { key: 'logoPlaceholder', label: 'Badge Acronym / Logo Text', type: 'text', placeholder: 'SHJ-GOV' }
    ],
    defaultValues: {
      name: 'Dubai Electricity Water Authority (DEWA)',
      sector: 'Government & Authorities',
      country: 'UAE',
      projectsCount: 4,
      logoPlaceholder: 'DEWA'
    }
  },
  'article-post': {
    type: 'article-post',
    title: 'Bulletin Article & Viewpoint',
    description: 'Engineering bulletin post with category, tags, and rich content body.',
    icon: FileText,
    fields: [
      { key: 'title', label: 'Article Headline', type: 'text', placeholder: 'How Value Engineering Saves Clients Millions Without Compromising Quality', required: true },
      { key: 'slug', label: 'URL Slug', type: 'text', placeholder: 'value-engineering-saves-millions-gcc' },
      {
        key: 'category',
        label: 'Bulletin Category',
        type: 'select',
        options: [
          { label: 'COMMERCIAL MANAGEMENT', value: 'COMMERCIAL MANAGEMENT' },
          { label: 'COST CONSULTANCY', value: 'COST CONSULTANCY' },
          { label: 'STRUCTURAL ENGINEERING', value: 'STRUCTURAL ENGINEERING' },
          { label: 'DESIGN CONSULTANCY', value: 'DESIGN CONSULTANCY' },
          { label: 'PROJECT MANAGEMENT', value: 'PROJECT MANAGEMENT' },
          { label: 'COMPANY NEWS', value: 'COMPANY NEWS' }
        ]
      },
      { key: 'excerpt', label: 'Executive Summary Excerpt', type: 'textarea', placeholder: 'Strategic commercial management goes beyond cutting costs...' },
      { key: 'coverImage', label: 'Header Cover Photograph', type: 'image', placeholder: 'https://images.unsplash.com/...' },
      { key: 'body', label: 'Article Body Narrative', type: 'rich-text', placeholder: 'Detailed technical analysis and case study findings...' },
      { key: 'authorName', label: 'Author Name', type: 'text', placeholder: 'Eng. Tariq Al-Mansoor' },
      { key: 'authorRole', label: 'Author Role / Credentials', type: 'text', placeholder: 'Managing Director & Chartered Surveyor' },
      { key: 'tags', label: 'Topic Tags (List)', type: 'list', placeholder: 'Add tag (e.g. Value Engineering)...' }
    ],
    defaultValues: {
      title: 'The Evolution of Cost Consultancy in GCC Megaprojects',
      slug: 'evolution-of-cost-consultancy-gcc',
      category: 'COMMERCIAL MANAGEMENT',
      excerpt: 'How precision Bill of Quantities (BOQ), value engineering, and FIDIC-aligned dispute avoidance are transforming commercial delivery.',
      coverImage: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
      body: 'Cost management in Gulf megaprojects has fundamentally transitioned from retrospective accounting to predictive advisory.',
      authorName: 'Simon K. Davies, MRICS',
      authorRole: 'Head of Commercial Management',
      tags: ['Cost Consultancy', 'Quantity Surveying', 'FIDIC', 'GCC Construction']
    }
  },
  'cta-banner': {
    type: 'cta-banner',
    title: 'Call to Action Banner',
    description: 'Direct consultation prompt prompting instant RFQ proposals.',
    icon: Sparkles,
    fields: [
      { key: 'badgeText', label: 'Badge Eyebrow', type: 'text', placeholder: 'EXECUTIVE ADVISORY', required: true },
      { key: 'title', label: 'Banner Heading', type: 'text', placeholder: 'COMMISSION AN INDEPENDENT COMMERCIAL AUDIT', required: true },
      { key: 'subtitle', label: 'Action Paragraph', type: 'textarea', placeholder: 'Connect directly with chartered quantity surveyors and principal structural consultants...' },
      { key: 'ctaText', label: 'Button Text', type: 'text', placeholder: 'REQUEST RFQ PROPOSAL' },
      { key: 'ctaLink', label: 'Button Link / Modal', type: 'text', placeholder: '/contact' }
    ],
    defaultValues: {
      badgeText: 'EXECUTIVE ADVISORY',
      title: 'COMMISSION AN INDEPENDENT COMMERCIAL AUDIT',
      subtitle: 'Connect directly with chartered quantity surveyors and principal structural consultants in our Sharjah HQ.',
      ctaText: 'REQUEST RFQ PROPOSAL',
      ctaLink: '/contact'
    }
  },
  'generic-section': {
    type: 'generic-section',
    title: 'Generic Section Block',
    description: 'Flexible content block with title, subtitle, CTA button, and visibility controls.',
    icon: Layers,
    fields: [
      { key: 'name', label: 'Internal Section Name', type: 'text', placeholder: 'Overview Strip', required: true },
      { key: 'badgeText', label: 'Eyebrow / Badge Text', type: 'text', placeholder: 'SECTION BADGE' },
      { key: 'title', label: 'Section Headline', type: 'text', placeholder: 'Section Title', required: true },
      { key: 'subtitle', label: 'Supporting Description', type: 'textarea', placeholder: 'Description of this section...' },
      { key: 'imageUrl', label: 'Background / Feature Image', type: 'image' },
      { key: 'ctaText', label: 'Button Label', type: 'text', placeholder: 'Learn More' },
      { key: 'ctaLink', label: 'Button Link', type: 'text', placeholder: '/services' },
      { key: 'enabled', label: 'Published & Visible', type: 'toggle' }
    ],
    defaultValues: {
      name: 'Custom Section Block',
      badgeText: 'OVERVIEW',
      title: 'PRECISION ENGINEERING SERVICES',
      subtitle: 'Delivering world-class engineering solutions across the United Arab Emirates and broader GCC.',
      ctaText: 'EXPLORE SERVICES',
      ctaLink: '/services',
      enabled: true
    }
  }
};

export interface ContentEditorProps {
  structureType: ContentStructureType;
  initialData?: Record<string, any>;
  titleOverride?: string;
  onSaveDraft?: (data: Record<string, any>) => Promise<boolean | void> | boolean | void;
  onPublish?: (data: Record<string, any>) => Promise<boolean | void> | boolean | void;
  onClose?: () => void;
  isModal?: boolean;
}

export const ContentEditor: React.FC<ContentEditorProps> = ({
  structureType,
  initialData = {},
  titleOverride,
  onSaveDraft,
  onPublish,
  onClose,
  isModal = true
}) => {
  const { showToast } = useApp();
  const schema = STRUCTURE_SCHEMAS[structureType] || STRUCTURE_SCHEMAS['generic-section'];

  const [formData, setFormData] = useState<Record<string, any>>(() => {
    return {
      ...schema.defaultValues,
      ...initialData,
      status: initialData.status || 'published'
    };
  });

  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [showLivePreview, setShowLivePreview] = useState(false);
  const [activeUploadFieldKey, setActiveUploadFieldKey] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isDirty, setIsDirty] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync when initialData changes
  useEffect(() => {
    if (initialData && Object.keys(initialData).length > 0) {
      setFormData((prev) => ({
        ...prev,
        ...initialData
      }));
    }
  }, [initialData]);

  const handleFieldChange = (key: string, value: any) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    setIsDirty(true);
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleListAddItem = (key: string, itemText: string) => {
    if (!itemText.trim()) return;
    const currentList = Array.isArray(formData[key]) ? formData[key] : [];
    handleFieldChange(key, [...currentList, itemText.trim()]);
  };

  const handleListRemoveItem = (key: string, index: number) => {
    const currentList = Array.isArray(formData[key]) ? formData[key] : [];
    handleFieldChange(
      key,
      currentList.filter((_, idx) => idx !== index)
    );
  };

  // Image Upload handler
  const handleTriggerUpload = (key: string) => {
    setActiveUploadFieldKey(key);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeUploadFieldKey) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (PNG, JPG, WebP, SVG)', 'warning');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      showToast('Image size exceeds 10MB limit', 'warning');
      return;
    }

    setIsUploadingImage(true);
    try {
      const res = await mediaApi.upload(file);
      if (res && res.success && res.url) {
        handleFieldChange(activeUploadFieldKey, res.url);
        showToast('Image uploaded and linked successfully', 'success');
      } else {
        // Fallback to base64 Data URL so image persists in JSON/MySQL and across all browser tabs
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            handleFieldChange(activeUploadFieldKey, reader.result);
            showToast('Image encoded and attached to section', 'success');
          }
        };
        reader.readAsDataURL(file);
      }
    } catch {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          handleFieldChange(activeUploadFieldKey, reader.result);
          showToast('Image attached to section', 'info');
        }
      };
      reader.readAsDataURL(file);
    } finally {
      setIsUploadingImage(false);
      setActiveUploadFieldKey(null);
    }
  };

  // Validation
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    schema.fields.forEach((field) => {
      if (field.required) {
        const val = formData[field.key];
        if (val === undefined || val === null || String(val).trim() === '') {
          newErrors[field.key] = `${field.label} is required.`;
        }
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Save Draft
  const handleSaveDraft = async () => {
    setIsSavingDraft(true);
    try {
      const draftPayload = {
        ...formData,
        status: 'draft',
        lastModified: new Date().toISOString()
      };
      setFormData(draftPayload);

      if (onSaveDraft) {
        await onSaveDraft(draftPayload);
      }
      setIsDirty(false);
      showToast(`Draft saved successfully for ${formData.title || schema.title}`, 'info');
    } catch (e: any) {
      showToast(e?.message || 'Failed to save draft', 'error');
    } finally {
      setIsSavingDraft(false);
    }
  };

  // Publish
  const handlePublish = async () => {
    if (!validateForm()) {
      showToast('Please fix highlighted fields before publishing', 'warning');
      return;
    }

    setIsPublishing(true);
    try {
      const publishPayload = {
        ...formData,
        status: 'published',
        publishedAt: formData.publishedAt || new Date().toISOString(),
        lastModified: new Date().toISOString()
      };
      setFormData(publishPayload);

      if (onPublish) {
        await onPublish(publishPayload);
      }
      setIsDirty(false);
      showToast(`Published successfully to MySQL database!`, 'success');
      if (onClose) {
        onClose();
      }
    } catch (e: any) {
      showToast(e?.message || 'Failed to publish to database', 'error');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleClose = () => {
    if (isDirty) {
      if (!window.confirm('You have unsaved changes. Discard changes?')) {
        return;
      }
    }
    if (onClose) onClose();
  };

  // Render Live Preview
  const renderLivePreviewCard = () => {
    return (
      <div className="bg-[#071528] rounded-xl p-5 text-white border border-slate-700 shadow-xl space-y-3 relative overflow-hidden">
        {typeof formData.imageUrl === 'string' && formData.imageUrl.trim() && (
          <div className="h-36 -mx-5 -mt-5 mb-4 relative overflow-hidden">
            <img
              src={formData.imageUrl.trim()}
              alt="Preview"
              className="w-full h-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#071528] via-[#071528]/40 to-transparent" />
          </div>
        )}

        <div className="flex items-center justify-between">
          {formData.badgeText && (
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#F5A623] text-[#0B1F3A] font-extrabold uppercase">
              {formData.badgeText}
            </span>
          )}
          <span
            className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase ${
              formData.status === 'published'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
            }`}
          >
            {formData.status || 'draft'}
          </span>
        </div>

        <h3 className="text-base font-extrabold uppercase font-heading text-white tracking-tight">
          {formData.title || 'Untitled Content'}
        </h3>

        {formData.subtitle && (
          <p className="text-xs text-slate-300 leading-relaxed font-normal">
            {formData.subtitle}
          </p>
        )}

        {formData.shortDesc && (
          <p className="text-xs text-slate-300 leading-relaxed font-normal">
            {formData.shortDesc}
          </p>
        )}

        {formData.deliverablePoints && Array.isArray(formData.deliverablePoints) && (
          <ul className="list-disc list-inside text-[11px] text-slate-300 space-y-1 font-mono pt-1">
            {formData.deliverablePoints.map((pt: string, idx: number) => (
              <li key={idx}>{pt}</li>
            ))}
          </ul>
        )}

        {formData.ctaText && (
          <div className="pt-2 flex items-center gap-2">
            <span className="inline-block px-3.5 py-1.5 rounded bg-[#F5A623] text-[#0B1F3A] text-xs font-extrabold uppercase tracking-wider">
              {formData.ctaText}
            </span>
            {formData.secondaryCtaText && (
              <span className="inline-block px-3.5 py-1.5 rounded border border-white/60 text-white text-xs font-bold uppercase tracking-wider">
                {formData.secondaryCtaText}
              </span>
            )}
          </div>
        )}
      </div>
    );
  };

  const IconComponent = schema.icon;

  const contentBody = (
    <div className="flex flex-col h-full">
      {/* Hidden file input for uploads */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelected}
        accept="image/*"
        className="hidden"
      />

      {/* Editor Header */}
      <div className="bg-[#0B1F3A] text-white p-4 sm:p-5 flex items-center justify-between border-b border-slate-700/80 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#F5A623] text-[#0B1F3A] flex items-center justify-center font-black">
            <IconComponent className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-[#F5A623] font-bold uppercase tracking-wider">
                UNIFIED CONTENT EDITOR • {schema.title}
              </span>
              <span
                className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold uppercase ${
                  formData.status === 'published'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                }`}
              >
                {formData.status || 'draft'}
              </span>
              {isDirty && (
                <span className="text-[9px] font-mono text-amber-400 font-semibold">
                  (Unsaved changes)
                </span>
              )}
            </div>
            <h2 className="text-sm sm:text-base font-extrabold uppercase font-heading truncate max-w-md">
              {titleOverride || formData.title || schema.title}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Live Preview Toggle */}
          <button
            type="button"
            onClick={() => setShowLivePreview(!showLivePreview)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              showLivePreview
                ? 'bg-[#F5A623] text-[#0B1F3A]'
                : 'bg-white/10 hover:bg-white/20 text-white'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Preview</span>
          </button>

          {isModal && (
            <button
              type="button"
              onClick={handleClose}
              className="p-1.5 rounded-lg bg-white/10 text-white hover:bg-white/20 transition cursor-pointer"
              title="Close Editor"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Workspace (Split View when preview enabled) */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-50">
        <div className={`grid gap-6 ${showLivePreview ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1 max-w-3xl mx-auto'}`}>
          {/* Form Fields Column */}
          <div className={showLivePreview ? 'lg:col-span-7 space-y-4' : 'space-y-4'}>
            <div className="bg-white rounded-xl border border-[#E3E6EB] p-5 shadow-xs space-y-4">
              {schema.fields.map((field) => {
                const value = formData[field.key];
                const error = errors[field.key];

                return (
                  <div key={field.key} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-[#0B1F3A] uppercase tracking-wider font-mono flex items-center gap-1">
                        <span>{field.label}</span>
                        {field.required && <span className="text-red-500 font-bold">*</span>}
                      </label>
                      {field.description && (
                        <span className="text-[10px] text-slate-400 font-normal">
                          {field.description}
                        </span>
                      )}
                    </div>

                    {/* TEXT INPUT */}
                    {field.type === 'text' && (
                      <input
                        type="text"
                        value={value || ''}
                        onChange={(e) => handleFieldChange(field.key, e.target.value)}
                        placeholder={field.placeholder}
                        className={`w-full px-3 py-2 text-xs rounded-lg border bg-white focus:outline-none transition ${
                          error
                            ? 'border-red-400 focus:border-red-500'
                            : 'border-[#E3E6EB] focus:border-[#F5A623]'
                        }`}
                      />
                    )}

                    {/* NUMBER INPUT */}
                    {field.type === 'number' && (
                      <input
                        type="number"
                        value={value ?? ''}
                        onChange={(e) => handleFieldChange(field.key, parseFloat(e.target.value) || 0)}
                        placeholder={field.placeholder}
                        className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#E3E6EB] bg-white focus:outline-none focus:border-[#F5A623]"
                      />
                    )}

                    {/* TEXTAREA */}
                    {field.type === 'textarea' && (
                      <textarea
                        rows={3}
                        value={value || ''}
                        onChange={(e) => handleFieldChange(field.key, e.target.value)}
                        placeholder={field.placeholder}
                        className={`w-full px-3 py-2 text-xs rounded-lg border bg-white focus:outline-none transition leading-relaxed ${
                          error
                            ? 'border-red-400 focus:border-red-500'
                            : 'border-[#E3E6EB] focus:border-[#F5A623]'
                        }`}
                      />
                    )}

                    {/* RICH TEXT / MARKDOWN BODY */}
                    {field.type === 'rich-text' && (
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
                          <button
                            type="button"
                            onClick={() => {
                              const curr = value || '';
                              handleFieldChange(field.key, curr + '\n### Section Title\n');
                            }}
                            className="px-2 py-0.5 text-[10px] font-bold rounded hover:bg-white text-slate-700 font-mono"
                          >
                            H3 Title
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const curr = value || '';
                              handleFieldChange(field.key, curr + '**Bold Text** ');
                            }}
                            className="px-2 py-0.5 text-[10px] font-bold rounded hover:bg-white text-slate-700 font-mono"
                          >
                            Bold
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const curr = value || '';
                              handleFieldChange(field.key, curr + '\n- Bullet deliverable\n');
                            }}
                            className="px-2 py-0.5 text-[10px] font-bold rounded hover:bg-white text-slate-700 font-mono"
                          >
                            • Bullet
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const curr = value || '';
                              handleFieldChange(field.key, curr + '\n> "Engineering quote or FIDIC clause"\n');
                            }}
                            className="px-2 py-0.5 text-[10px] font-bold rounded hover:bg-white text-slate-700 font-mono"
                          >
                            Quote
                          </button>
                        </div>
                        <textarea
                          rows={6}
                          value={value || ''}
                          onChange={(e) => handleFieldChange(field.key, e.target.value)}
                          placeholder={field.placeholder}
                          className="w-full px-3 py-2 text-xs font-sans rounded-lg border border-[#E3E6EB] bg-white focus:outline-none focus:border-[#F5A623] leading-relaxed"
                        />
                      </div>
                    )}

                    {/* SELECT DROPDOWN */}
                    {field.type === 'select' && (
                      <select
                        value={value || ''}
                        onChange={(e) => handleFieldChange(field.key, e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#E3E6EB] bg-white focus:outline-none focus:border-[#F5A623]"
                      >
                        {field.options?.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    )}

                    {/* TOGGLE SWITCH */}
                    {field.type === 'toggle' && (
                      <div className="flex items-center gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => handleFieldChange(field.key, !value)}
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                            value ? 'bg-[#F5A623]' : 'bg-slate-300'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                              value ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                        <span className="text-xs font-semibold text-[#0B1F3A]">
                          {value ? 'Active / Visible' : 'Disabled / Hidden'}
                        </span>
                      </div>
                    )}

                    {/* IMAGE UPLOADER & PICKER */}
                    {field.type === 'image' && (
                      <div className="space-y-2">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={value || ''}
                            onChange={(e) => handleFieldChange(field.key, e.target.value)}
                            placeholder="https://images.unsplash.com/... or /uploads/..."
                            className="flex-1 px-3 py-2 text-xs font-mono rounded-lg border border-[#E3E6EB] bg-white focus:outline-none focus:border-[#F5A623]"
                          />
                          <button
                            type="button"
                            onClick={() => handleTriggerUpload(field.key)}
                            disabled={isUploadingImage}
                            className="px-3.5 py-2 bg-[#0B1F3A] hover:bg-[#122B4E] text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition shrink-0 cursor-pointer disabled:opacity-50"
                          >
                            {isUploadingImage && activeUploadFieldKey === field.key ? (
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Upload className="w-3.5 h-3.5 text-[#F5A623]" />
                            )}
                            <span>Upload Image</span>
                          </button>
                        </div>

                        {typeof value === 'string' && value.trim() && (
                          <div className="relative rounded-lg overflow-hidden border border-slate-200 h-28 w-full max-w-sm group">
                            <img
                              src={value.trim()}
                              alt="Thumbnail"
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                              <a
                                href={value}
                                target="_blank"
                                rel="noreferrer"
                                className="p-1.5 rounded bg-white/20 text-white hover:bg-white/40"
                                title="Open full"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </a>
                              <button
                                type="button"
                                onClick={() => handleFieldChange(field.key, '')}
                                className="p-1.5 rounded bg-red-500/80 text-white hover:bg-red-600"
                                title="Clear image"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* LIST OF BULLET POINTS / ITEMS */}
                    {field.type === 'list' && (
                      <div className="space-y-2">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            id={`add-input-${field.key}`}
                            placeholder={field.placeholder || 'Type item and click Add...'}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                const input = e.currentTarget;
                                handleListAddItem(field.key, input.value);
                                input.value = '';
                              }
                            }}
                            className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-[#E3E6EB] bg-white focus:outline-none focus:border-[#F5A623]"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const input = document.getElementById(`add-input-${field.key}`) as HTMLInputElement;
                              if (input) {
                                handleListAddItem(field.key, input.value);
                                input.value = '';
                              }
                            }}
                            className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0B1F3A] text-xs font-bold flex items-center gap-1 transition"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add</span>
                          </button>
                        </div>

                        {Array.isArray(value) && value.length > 0 && (
                          <div className="space-y-1.5 max-h-48 overflow-y-auto pt-1">
                            {value.map((item: string, idx: number) => (
                              <div
                                key={idx}
                                className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                              >
                                <span className="font-sans text-slate-800 break-words flex-1">
                                  {item}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleListRemoveItem(field.key, idx)}
                                  className="text-slate-400 hover:text-red-600 transition shrink-0"
                                  title="Delete item"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Error display */}
                    {error && (
                      <div className="text-[11px] text-red-600 font-semibold flex items-center gap-1 pt-0.5">
                        <AlertCircle className="w-3 h-3" />
                        <span>{error}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Preview Column */}
          {showLivePreview && (
            <div className="lg:col-span-5 space-y-3">
              <div className="text-xs font-extrabold text-[#0B1F3A] uppercase font-mono tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#F5A623]" />
                <span>Live Component Preview</span>
              </div>
              {renderLivePreviewCard()}
            </div>
          )}
        </div>
      </div>

      {/* Editor Footer Actions: Save Draft vs Publish */}
      <div className="bg-white border-t border-[#E3E6EB] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          <span>
            Status: <strong className="uppercase text-[#0B1F3A]">{formData.status || 'draft'}</strong>
          </span>
          {formData.lastModified && (
            <span className="text-slate-400">
              • Modified {new Date(formData.lastModified).toLocaleDateString()}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {isModal && (
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 rounded-lg text-xs font-bold text-slate-600 hover:text-slate-800 hover:bg-slate-100 transition cursor-pointer"
            >
              Cancel
            </button>
          )}

          {/* SAVE DRAFT ACTION */}
          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={isSavingDraft || isPublishing}
            className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
          >
            {isSavingDraft ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5 text-amber-500" />
            )}
            <span>Save Draft</span>
          </button>

          {/* PUBLISH ACTION */}
          <button
            type="button"
            onClick={handlePublish}
            disabled={isPublishing || isSavingDraft}
            className="px-5 py-2.5 rounded-lg bg-[#F5A623] hover:bg-[#E8911A] text-[#0B1F3A] text-xs font-extrabold uppercase tracking-wider shadow-xs flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
          >
            {isPublishing ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <CheckCircle className="w-4 h-4" />
            )}
            <span>Publish to Live Site</span>
          </button>
        </div>
      </div>
    </div>
  );

  if (isModal) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
        <div className="bg-white rounded-2xl max-w-4xl w-full h-[90vh] border border-slate-200 shadow-2xl overflow-hidden flex flex-col">
          {contentBody}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-[#E3E6EB] shadow-xs overflow-hidden flex flex-col min-h-[500px]">
      {contentBody}
    </div>
  );
};
