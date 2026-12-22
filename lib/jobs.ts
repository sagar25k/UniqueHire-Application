export interface Job {
  id: number
  title: string
  department: string
  location: string
  type: string
  experience: string
}

export const jobs: Job[] = [
  {
    id: 1,
    title: "Senior Full Stack Developer",
    department: "Engineering",
    location: "Bangalore, India",
    type: "Full-time",
    experience: "5+ years",
  },
  {
    id: 2,
    title: "DevOps Engineer",
    department: "Infrastructure",
    location: "Hyderabad, India",
    type: "Full-time",
    experience: "3+ years",
  },
  {
    id: 3,
    title: "Data Scientist",
    department: "AI/ML",
    location: "Remote",
    type: "Full-time",
    experience: "4+ years",
  },
  {
    id: 4,
    title: "Technical Recruiter",
    department: "HR",
    location: "USA",
    type: "Full-time",
    experience: "2+ years",
  },
  {
    id: 5,
    title: "Cloud Architect",
    department: "Infrastructure",
    location: "Canada",
    type: "Full-time",
    experience: "6+ years",
  },
  {
    id: 6,
    title: "UI/UX Designer",
    department: "Design",
    location: "Bangalore, India",
    type: "Full-time",
    experience: "3+ years",
  },
]
