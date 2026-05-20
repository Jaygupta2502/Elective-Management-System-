import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, GraduationCap, HeadphonesIcon, ArrowRight, Building } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";

const Index = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();



  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  const panels = [
    {
      title: "Students",
      description: "Access your personal data, elective buckets, and semester results",
      icon: GraduationCap,
      color: "primary",
      features: ["View TCS Room Details", "Elective Selection", "Check Results", "MOM Selections"],
      path: "/auth",
    },
    {
      title: "Faculty & Coordinators",
      description: "Manage courses, evaluate students, and coordinate academic activities",
      icon: Users,
      color: "secondary",
      features: ["Course Management", "Student Evaluation", "Elective Coordination", "Result Processing"],
      path: "/auth",
    },
    {
      title: "Support System",
      description: "Administrative support and technical assistance for all users",
      icon: HeadphonesIcon,
      color: "accent",
      features: ["Technical Support", "User Management", "System Maintenance", "Data Backup"],
      path: "/auth",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-secondary to-primary opacity-10" />
        <div className="relative max-w-7xl mx-auto px-6 py-20 text-center">
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-primary/10 rounded-full">
              <Building className="w-16 h-16 text-primary" />
            </div>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-4 tracking-tight">
            Architecture Portal
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            A comprehensive management system for students, faculty, and support staff
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button 
              size="lg" 
              className="bg-gradient-to-r from-primary to-secondary hover:opacity-90 shadow-lg"
              onClick={() => navigate('/auth')}
            >
              Get Started
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Panels Section */}
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-3">Choose Your Portal</h2>
          <p className="text-muted-foreground">Select the panel that matches your role</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {panels.map((panel, index) => (
            <Card 
              key={index} 
              className="group hover:shadow-xl transition-all duration-300 border-border hover:scale-105 cursor-pointer"
              onClick={() => navigate(panel.path)}
            >
              <CardHeader>
                <div className={`w-14 h-14 rounded-lg bg-${panel.color}/10 flex items-center justify-center mb-4 group-hover:bg-${panel.color}/20 transition-colors`}>
                  <panel.icon className={`w-7 h-7 text-${panel.color}`} />
                </div>
                <CardTitle className="text-2xl text-foreground">{panel.title}</CardTitle>
                <CardDescription className="text-base">{panel.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 mb-6">
                  {panel.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button 
                  variant="outline" 
                  className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(panel.path);
                  }}
                >
                  Sign In
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="bg-muted py-8 mt-16">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-muted-foreground text-sm">
            © 2024 Architecture Portal. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Index;