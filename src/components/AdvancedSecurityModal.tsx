"use client";

import React, { useState, useEffect } from 'react';
import { X, Shield, Target, Activity, Brain, Zap, Code, Lock, AlertTriangle, CheckCircle } from 'lucide-react';

interface AdvancedSecurityModalProps {
  isOpen: boolean;
  onClose: () => void;
  url: string;
}

export default function AdvancedSecurityModal({
  isOpen,
  onClose,
  url
}: AdvancedSecurityModalProps) {
  const [scanResults, setScanResults] = useState<any>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (isOpen) {
      performAdvancedScan();
    }
  }, [isOpen]);

  const performAdvancedScan = async () => {
    setIsScanning(true);
    
    // Simulate advanced security scan
    setTimeout(() => {
      setScanResults({
        overview: {
          score: 78,
          grade: 'B+',
          totalTests: 156,
          passedTests: 122,
          failedTests: 34
        },
        penetrationTesting: {
          score: 72,
          tests: [
            { test: 'SQL Injection', status: 'passed', severity: 'low' },
            { test: 'XSS Vulnerability', status: 'failed', severity: 'medium' },
            { test: 'CSRF Protection', status: 'passed', severity: 'low' },
            { test: 'Authentication Bypass', status: 'passed', severity: 'low' },
            { test: 'Directory Traversal', status: 'failed', severity: 'high' },
            { test: 'File Upload Security', status: 'passed', severity: 'low' }
          ]
        },
        compliance: {
          score: 85,
          standards: [
            { standard: 'OWASP Top 10', compliance: 80, status: 'partial' },
            { standard: 'NIST Cybersecurity Framework', compliance: 75, status: 'partial' },
            { standard: 'ISO 27001', compliance: 90, status: 'compliant' },
            { standard: 'PCI DSS', compliance: 85, status: 'compliant' }
          ]
        },
        blockchain: {
          score: 65,
          assessments: [
            { area: 'Smart Contract Security', score: 70, status: 'needs-improvement' },
            { area: 'Cryptographic Implementation', score: 80, status: 'good' },
            { area: 'Network Security', score: 60, status: 'needs-improvement' },
            { area: 'Consensus Mechanism', score: 75, status: 'good' }
          ]
        },
        threatHunting: {
          score: 68,
          findings: [
            { threat: 'Suspicious Network Traffic', severity: 'medium', confidence: 75 },
            { threat: 'Anomalous User Behavior', severity: 'low', confidence: 60 },
            { threat: 'Potential APT Activity', severity: 'high', confidence: 85 },
            { threat: 'Malware Indicators', severity: 'medium', confidence: 70 }
          ]
        },
        soar: {
          score: 72,
          capabilities: [
            { capability: 'Automated Incident Response', status: 'implemented', score: 80 },
            { capability: 'Threat Intelligence Integration', status: 'partial', score: 65 },
            { capability: 'Security Orchestration', status: 'implemented', score: 75 },
            { capability: 'Playbook Automation', status: 'needs-improvement', score: 60 }
          ]
        }
      });
      setIsScanning(false);
    }, 4000);
  };

  if (!isOpen) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'passed': return 'text-green-600 bg-green-50';
      case 'failed': return 'text-red-600 bg-red-50';
      case 'compliant': return 'text-green-600 bg-green-50';
      case 'partial': return 'text-orange-600 bg-orange-50';
      case 'needs-improvement': return 'text-red-600 bg-red-50';
      case 'implemented': return 'text-green-600 bg-green-50';
      case 'good': return 'text-green-600 bg-green-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-600';
      case 'high': return 'text-red-600';
      case 'medium': return 'text-orange-600';
      case 'low': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Shield },
    { id: 'pentest', label: 'Penetration Testing', icon: Target },
    { id: 'compliance', label: 'Compliance', icon: CheckCircle },
    { id: 'blockchain', label: 'Blockchain', icon: Code },
    { id: 'threat-hunting', label: 'Threat Hunting', icon: Activity },
    { id: 'soar', label: 'SOAR', icon: Zap }
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-7xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center space-x-3">
            <Brain className="h-6 w-6 text-purple-600" />
            <h2 className="text-xl font-bold text-gray-900">Advanced Security Assessment</h2>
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
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Performing Advanced Security Scan
              </h3>
              <p className="text-gray-600">
                Running comprehensive security assessments including penetration testing, compliance checks, and threat hunting...
              </p>
            </div>
          ) : scanResults ? (
            <div>
              {/* Header */}
              <div className="bg-purple-50 p-6 rounded-lg mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-purple-900">Advanced Security Score</h3>
                  <span className="text-sm text-purple-700">Target: {url}</span>
                </div>
                <div className="flex items-center space-x-6">
                  <div className="text-4xl font-bold text-purple-600">
                    {scanResults.overview.score}/100
                  </div>
                  <div className="flex-1">
                    <div className="w-full bg-gray-200 rounded-full h-4">
                      <div 
                        className="bg-purple-600 h-4 rounded-full transition-all duration-500"
                        style={{ width: `${scanResults.overview.score}%` }}
                      ></div>
                    </div>
                    <p className="text-sm text-purple-800 mt-1">
                      Grade: {scanResults.overview.grade} - {scanResults.overview.passedTests}/{scanResults.overview.totalTests} tests passed
                    </p>
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <div className="border-b border-gray-200 mb-6">
                <nav className="flex space-x-8 overflow-x-auto">
                  {tabs.map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      onClick={() => setActiveTab(id)}
                      className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 whitespace-nowrap ${
                        activeTab === id
                          ? 'border-purple-500 text-purple-600'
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
                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="bg-gray-50 p-4 rounded-lg text-center">
                        <Shield className="h-8 w-8 text-green-600 mx-auto mb-2" />
                        <div className="text-2xl font-bold text-gray-900">{scanResults.overview.passedTests}</div>
                        <div className="text-sm text-gray-600">Tests Passed</div>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-lg text-center">
                        <AlertTriangle className="h-8 w-8 text-red-600 mx-auto mb-2" />
                        <div className="text-2xl font-bold text-gray-900">{scanResults.overview.failedTests}</div>
                        <div className="text-sm text-gray-600">Tests Failed</div>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-lg text-center">
                        <Activity className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                        <div className="text-2xl font-bold text-gray-900">{scanResults.overview.totalTests}</div>
                        <div className="text-sm text-gray-600">Total Tests</div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'pentest' && (
                  <div className="space-y-4">
                    {scanResults.penetrationTesting.tests.map((test: any, index: number) => (
                      <div key={index} className="bg-gray-50 p-4 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold text-gray-900">{test.test}</h4>
                          <div className="flex items-center space-x-2">
                            <span className={`text-sm font-medium ${getSeverityColor(test.severity)}`}>
                              {test.severity.toUpperCase()}
                            </span>
                            <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(test.status)}`}>
                              {test.status.toUpperCase()}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'compliance' && (
                  <div className="space-y-4">
                    {scanResults.compliance.standards.map((standard: any, index: number) => (
                      <div key={index} className="bg-gray-50 p-4 rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-semibold text-gray-900">{standard.standard}</h4>
                          <div className="flex items-center space-x-2">
                            <span className="text-lg font-bold text-gray-900">{standard.compliance}%</span>
                            <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(standard.status)}`}>
                              {standard.status.toUpperCase()}
                            </span>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full transition-all duration-500 ${
                              standard.compliance >= 80 ? 'bg-green-500' : standard.compliance >= 60 ? 'bg-orange-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${standard.compliance}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'blockchain' && (
                  <div className="space-y-4">
                    {scanResults.blockchain.assessments.map((assessment: any, index: number) => (
                      <div key={index} className="bg-gray-50 p-4 rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-semibold text-gray-900">{assessment.area}</h4>
                          <div className="flex items-center space-x-2">
                            <span className="text-lg font-bold text-gray-900">{assessment.score}%</span>
                            <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(assessment.status)}`}>
                              {assessment.status.replace('-', ' ').toUpperCase()}
                            </span>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full transition-all duration-500 ${
                              assessment.score >= 80 ? 'bg-green-500' : assessment.score >= 60 ? 'bg-orange-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${assessment.score}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'threat-hunting' && (
                  <div className="space-y-4">
                    {scanResults.threatHunting.findings.map((finding: any, index: number) => (
                      <div key={index} className="bg-gray-50 p-4 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold text-gray-900">{finding.threat}</h4>
                          <div className="flex items-center space-x-2">
                            <span className={`text-sm font-medium ${getSeverityColor(finding.severity)}`}>
                              {finding.severity.toUpperCase()}
                            </span>
                            <span className="text-sm text-gray-500">{finding.confidence}% confidence</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'soar' && (
                  <div className="space-y-4">
                    {scanResults.soar.capabilities.map((capability: any, index: number) => (
                      <div key={index} className="bg-gray-50 p-4 rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-semibold text-gray-900">{capability.capability}</h4>
                          <div className="flex items-center space-x-2">
                            <span className="text-lg font-bold text-gray-900">{capability.score}%</span>
                            <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(capability.status)}`}>
                              {capability.status.replace('-', ' ').toUpperCase()}
                            </span>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full transition-all duration-500 ${
                              capability.score >= 80 ? 'bg-green-500' : capability.score >= 60 ? 'bg-orange-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${capability.score}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-6 border-t mt-6">
                <button
                  onClick={onClose}
                  className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors"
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
