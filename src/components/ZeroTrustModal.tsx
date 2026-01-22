"use client";

import React, { useState, useEffect } from 'react';
import { X, Shield, Lock, Users, Network, Database, AlertTriangle, CheckCircle } from 'lucide-react';

interface ZeroTrustModalProps {
  isOpen: boolean;
  onClose: () => void;
  url: string;
}

export default function ZeroTrustModal({
  isOpen,
  onClose,
  url
}: ZeroTrustModalProps) {
  const [scanResults, setScanResults] = useState<any>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (isOpen) {
      performZeroTrustScan();
    }
  }, [isOpen]);

  const performZeroTrustScan = async () => {
    setIsScanning(true);
    
    // Simulate Zero Trust security scan
    setTimeout(() => {
      setScanResults({
        overallScore: 72,
        grade: 'B',
        principles: [
          {
            principle: 'Verify Explicitly',
            score: 85,
            status: 'compliant',
            description: 'All access requests are verified and validated',
            details: ['Multi-factor authentication implemented', 'Device trust verification active', 'User identity validation in place']
          },
          {
            principle: 'Use Least Privilege Access',
            score: 78,
            status: 'compliant',
            description: 'Users have minimum necessary access permissions',
            details: ['Role-based access control configured', 'Regular access reviews conducted', 'Privileged access management implemented']
          },
          {
            principle: 'Assume Breach',
            score: 65,
            status: 'partial',
            description: 'Security monitoring and incident response capabilities',
            details: ['Security monitoring partially implemented', 'Incident response plan exists', 'Threat detection needs improvement']
          }
        ],
        securityControls: [
          {
            control: 'Identity & Access Management',
            status: 'implemented',
            score: 88,
            details: ['Multi-factor authentication', 'Single sign-on (SSO)', 'Identity governance']
          },
          {
            control: 'Network Security',
            status: 'implemented',
            score: 75,
            details: ['Network segmentation', 'Firewall rules', 'VPN access controls']
          },
          {
            control: 'Data Protection',
            status: 'partial',
            score: 62,
            details: ['Data encryption at rest', 'Data loss prevention', 'Backup and recovery']
          },
          {
            control: 'Device Security',
            status: 'implemented',
            score: 80,
            details: ['Device compliance policies', 'Endpoint protection', 'Mobile device management']
          },
          {
            control: 'Application Security',
            status: 'needs-improvement',
            score: 55,
            details: ['Application security testing', 'Secure development practices', 'API security']
          },
          {
            control: 'Monitoring & Analytics',
            status: 'partial',
            score: 68,
            details: ['Security information and event management', 'User behavior analytics', 'Threat intelligence']
          }
        ],
        recommendations: [
          'Implement comprehensive security monitoring',
          'Enhance application security testing',
          'Improve data protection measures',
          'Strengthen incident response capabilities',
          'Regular security assessments and updates'
        ],
        compliance: {
          nist: 75,
          iso27001: 68,
          soc2: 82,
          pci: 70
        }
      });
      setIsScanning(false);
    }, 3000);
  };

  if (!isOpen) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'compliant': return 'text-green-600 bg-green-50';
      case 'partial': return 'text-orange-600 bg-orange-50';
      case 'needs-improvement': return 'text-red-600 bg-red-50';
      case 'implemented': return 'text-green-600 bg-green-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-orange-600';
    return 'text-red-600';
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Shield },
    { id: 'principles', label: 'Zero Trust Principles', icon: Lock },
    { id: 'controls', label: 'Security Controls', icon: Network },
    { id: 'compliance', label: 'Compliance', icon: CheckCircle }
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center space-x-3">
            <Shield className="h-6 w-6 text-blue-600" />
            <h2 className="text-xl font-bold text-gray-900">Zero Trust Security Assessment</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6">
          {isScanning ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Performing Zero Trust Assessment
              </h3>
              <p className="text-gray-600">
                Analyzing security controls and compliance with Zero Trust principles...
              </p>
            </div>
          ) : scanResults ? (
            <div>
              {/* Header */}
              <div className="bg-blue-50 p-6 rounded-lg mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-blue-900">Zero Trust Security Score</h3>
                  <span className="text-sm text-blue-700">Target: {url}</span>
                </div>
                <div className="flex items-center space-x-6">
                  <div className="text-4xl font-bold text-blue-600">
                    {scanResults.overallScore}/100
                  </div>
                  <div className="flex-1">
                    <div className="w-full bg-gray-200 rounded-full h-4">
                      <div 
                        className="bg-blue-600 h-4 rounded-full transition-all duration-500"
                        style={{ width: `${scanResults.overallScore}%` }}
                      ></div>
                    </div>
                    <p className="text-sm text-blue-800 mt-1">
                      Grade: {scanResults.grade} - {scanResults.overallScore >= 80 ? 'Excellent' : scanResults.overallScore >= 60 ? 'Good' : 'Needs Improvement'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <div className="border-b border-gray-200 mb-6">
                <nav className="flex space-x-8">
                  {tabs.map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      onClick={() => setActiveTab(id)}
                      className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                        activeTab === id
                          ? 'border-blue-500 text-blue-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{label}</span>
                    </button>
                  ))}
                </nav>
              </div>

              {/* Tab Content */}
              <div className="min-h-96">
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <h4 className="font-semibold text-gray-900 mb-3">Security Principles</h4>
                        <div className="space-y-2">
                          {scanResults.principles.map((principle: any, index: number) => (
                            <div key={index} className="flex items-center justify-between">
                              <span className="text-sm text-gray-700">{principle.principle}</span>
                              <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(principle.status)}`}>
                                {principle.score}%
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <h4 className="font-semibold text-gray-900 mb-3">Key Recommendations</h4>
                        <ul className="space-y-2">
                          {scanResults.recommendations.slice(0, 3).map((rec: string, index: number) => (
                            <li key={index} className="flex items-start space-x-2">
                              <AlertTriangle className="h-4 w-4 text-orange-500 mt-0.5 flex-shrink-0" />
                              <span className="text-sm text-gray-700">{rec}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'principles' && (
                  <div className="space-y-4">
                    {scanResults.principles.map((principle: any, index: number) => (
                      <div key={index} className="bg-gray-50 p-4 rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-semibold text-gray-900">{principle.principle}</h4>
                          <div className="flex items-center space-x-2">
                            <span className={`text-lg font-bold ${getScoreColor(principle.score)}`}>
                              {principle.score}%
                            </span>
                            <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(principle.status)}`}>
                              {principle.status.toUpperCase()}
                            </span>
                          </div>
                        </div>
                        <p className="text-gray-600 text-sm mb-3">{principle.description}</p>
                        <div className="space-y-1">
                          {principle.details.map((detail: string, detailIndex: number) => (
                            <div key={detailIndex} className="flex items-center space-x-2">
                              <CheckCircle className="h-3 w-3 text-green-500" />
                              <span className="text-xs text-gray-600">{detail}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'controls' && (
                  <div className="space-y-4">
                    {scanResults.securityControls.map((control: any, index: number) => (
                      <div key={index} className="bg-gray-50 p-4 rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-semibold text-gray-900">{control.control}</h4>
                          <div className="flex items-center space-x-2">
                            <span className={`text-lg font-bold ${getScoreColor(control.score)}`}>
                              {control.score}%
                            </span>
                            <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(control.status)}`}>
                              {control.status.replace('-', ' ').toUpperCase()}
                            </span>
                          </div>
                        </div>
                        <div className="grid md:grid-cols-3 gap-2">
                          {control.details.map((detail: string, detailIndex: number) => (
                            <div key={detailIndex} className="flex items-center space-x-2">
                              <CheckCircle className="h-3 w-3 text-green-500" />
                              <span className="text-xs text-gray-600">{detail}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'compliance' && (
                  <div className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      {Object.entries(scanResults.compliance).map(([standard, score]: [string, any]) => (
                        <div key={standard} className="bg-gray-50 p-4 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-semibold text-gray-900">{standard.toUpperCase()}</h4>
                            <span className={`text-lg font-bold ${getScoreColor(score)}`}>
                              {score}%
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full transition-all duration-500 ${
                                score >= 80 ? 'bg-green-500' : score >= 60 ? 'bg-orange-500' : 'bg-red-500'
                              }`}
                              style={{ width: `${score}%` }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-6 border-t mt-6">
                <button
                  onClick={onClose}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
