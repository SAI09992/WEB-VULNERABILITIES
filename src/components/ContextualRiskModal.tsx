"use client";

import React, { useState, useEffect } from 'react';
import { X, AlertTriangle, Shield, TrendingUp, Target, Activity } from 'lucide-react';

interface ContextualRiskModalProps {
  isOpen: boolean;
  onClose: () => void;
  vulnerability: any;
}

export default function ContextualRiskModal({
  isOpen,
  onClose,
  vulnerability
}: ContextualRiskModalProps) {
  const [riskAnalysis, setRiskAnalysis] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    if (isOpen && vulnerability) {
      analyzeRisk();
    }
  }, [isOpen, vulnerability]);

  const analyzeRisk = async () => {
    setIsAnalyzing(true);
    
    // Simulate contextual risk analysis
    setTimeout(() => {
      setRiskAnalysis({
        overallRisk: 'medium',
        riskScore: 65,
        factors: [
          {
            factor: 'Attack Surface',
            risk: 'high',
            description: 'Large attack surface with multiple entry points',
            impact: 'Critical'
          },
          {
            factor: 'Data Sensitivity',
            risk: 'medium',
            description: 'Moderate sensitivity data exposure risk',
            impact: 'High'
          },
          {
            factor: 'User Impact',
            risk: 'low',
            description: 'Limited user impact potential',
            impact: 'Medium'
          },
          {
            factor: 'Business Impact',
            risk: 'medium',
            description: 'Potential for moderate business disruption',
            impact: 'High'
          }
        ],
        recommendations: [
          'Implement additional input validation',
          'Add rate limiting to prevent abuse',
          'Monitor for suspicious activity patterns',
          'Consider implementing Web Application Firewall (WAF)'
        ],
        threatIntelligence: {
          recentAttacks: 12,
          attackTrend: 'increasing',
          commonVectors: ['SQL Injection', 'XSS', 'CSRF']
        }
      });
      setIsAnalyzing(false);
    }, 1500);
  };

  if (!isOpen) return null;

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'high': return 'text-red-600 bg-red-50';
      case 'medium': return 'text-orange-600 bg-orange-50';
      case 'low': return 'text-green-600 bg-green-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getRiskIcon = (risk: string) => {
    switch (risk) {
      case 'high': return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case 'medium': return <Shield className="h-4 w-4 text-orange-600" />;
      case 'low': return <Shield className="h-4 w-4 text-green-600" />;
      default: return <Shield className="h-4 w-4 text-gray-600" />;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center space-x-3">
            <Target className="h-6 w-6 text-orange-600" />
            <h2 className="text-xl font-bold text-gray-900">Contextual Risk Analysis</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6">
          {isAnalyzing ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto mb-4"></div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Analyzing Risk Context
              </h3>
              <p className="text-gray-600">
                Evaluating vulnerability impact and business context...
              </p>
            </div>
          ) : riskAnalysis ? (
            <div className="space-y-6">
              {/* Overall Risk Score */}
              <div className="bg-gradient-to-r from-orange-50 to-red-50 p-6 rounded-lg">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Overall Risk Assessment</h3>
                  <div className={`px-3 py-1 rounded-full text-sm font-medium ${getRiskColor(riskAnalysis.overallRisk)}`}>
                    {riskAnalysis.overallRisk.toUpperCase()} RISK
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-3xl font-bold text-orange-600">
                    {riskAnalysis.riskScore}/100
                  </div>
                  <div className="flex-1">
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div 
                        className="bg-orange-600 h-3 rounded-full transition-all duration-500"
                        style={{ width: `${riskAnalysis.riskScore}%` }}
                      ></div>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      Risk score based on vulnerability severity and business impact
                    </p>
                  </div>
                </div>
              </div>

              {/* Risk Factors */}
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Risk Factors</h4>
                <div className="space-y-3">
                  {riskAnalysis.factors.map((factor: any, index: number) => (
                    <div key={index} className="bg-gray-50 p-4 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          {getRiskIcon(factor.risk)}
                          <span className="font-medium text-gray-900">{factor.factor}</span>
                        </div>
                        <div className={`px-2 py-1 rounded text-xs font-medium ${getRiskColor(factor.risk)}`}>
                          {factor.risk.toUpperCase()}
                        </div>
                      </div>
                      <p className="text-gray-600 text-sm mb-2">{factor.description}</p>
                      <div className="text-xs text-gray-500">
                        Impact: <span className="font-medium">{factor.impact}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Threat Intelligence */}
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="text-lg font-semibold text-blue-900 mb-3">Threat Intelligence</h4>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{riskAnalysis.threatIntelligence.recentAttacks}</div>
                    <div className="text-sm text-blue-800">Recent Attacks</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-red-600 capitalize">{riskAnalysis.threatIntelligence.attackTrend}</div>
                    <div className="text-sm text-blue-800">Attack Trend</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-purple-600">{riskAnalysis.threatIntelligence.commonVectors.length}</div>
                    <div className="text-sm text-blue-800">Common Vectors</div>
                  </div>
                </div>
                <div className="mt-3">
                  <p className="text-sm text-blue-800">
                    <strong>Common attack vectors:</strong> {riskAnalysis.threatIntelligence.commonVectors.join(', ')}
                  </p>
                </div>
              </div>

              {/* Recommendations */}
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-3">Risk Mitigation Recommendations</h4>
                <ul className="space-y-2">
                  {riskAnalysis.recommendations.map((rec: string, index: number) => (
                    <li key={index} className="flex items-start space-x-3">
                      <div className="bg-orange-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-medium mt-0.5">
                        {index + 1}
                      </div>
                      <span className="text-gray-700">{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex justify-end pt-4 border-t">
                <button
                  onClick={onClose}
                  className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg transition-colors"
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
