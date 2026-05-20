import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

import loginSlide1 from "@/assets/login-slide-1.jpg";
import loginSlide2 from "@/assets/login-slide-2.jpg";
import loginSlide3 from "@/assets/login-slide-3.jpg";

/**
 * Login schema
 * Email + Password (phone number for students)
 */
const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

const Auth = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [currentSlide, setCurrentSlide] = useState(0);

  const { signIn } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const slides = [loginSlide1, loginSlide2, loginSlide3];

  // Background slider animation
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // 🔐 Login handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      // Validate input
      loginSchema.parse({ email, password });

      // Call existing student login API
      const res = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Login failed");

      // Save token & user
      await signIn(email, password, data.token);

      // Decode JWT to detect role
      const payload = JSON.parse(atob(data.token.split(".")[1]));

      // Redirect based on role
      switch (payload.role) {
  case "student":
    navigate("/student-dashboard");
    break;

  case "support":
    navigate("/support-dashboard");
    break;

  case "coordinator":
    navigate("/coordinator-dashboard");
    break;

  default:
    navigate("/");
}
    } catch (err: any) {
      toast({
        title: "Login Failed",
        description: err.message || "Invalid credentials",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Image Slider */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        {slides.map((slide, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-transform duration-1000 ${
              index === currentSlide ? "translate-x-0" : "translate-x-full"
            }`}
            style={{
              backgroundImage: `url(${slide})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-transparent" />
          </div>
        ))}

        <div className="relative z-10 flex flex-col justify-center px-12 text-primary-foreground">
          <h1 className="text-5xl font-bold mb-4">Architecture Portal</h1>
          <p className="text-xl">
            Access your academic dashboard securely
          </p>
        </div>
      </div>

      {/* Right Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-background">
        <Card className="w-full max-w-md p-8 space-y-6 shadow-lg">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold">Sign In</h2>
            <p className="text-muted-foreground">
              Enter your credentials to continue
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Email</Label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
              />
            </div>

            <div>
              <Label>Password</Label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />
            </div>

            <Button className="w-full h-11 text-base" type="submit">
              Sign In
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default Auth;
