import { motion } from 'framer-motion'
import { Code, Server, Database, Cloud, GitBranch, Layers } from 'lucide-react'
import Section from './Section'
import SectionTitle from './SectionTitle'

const Skills = ({ isDarkMode }) => {
  const skills = [
    { name: 'Backend', stack: 'Node.js, Express, Python, FastAPI, REST APIs', icon: Server },
    { name: 'Frontend', stack: 'React, Next.js, JavaScript, TypeScript, Tailwind CSS', icon: Code },
    { name: 'Databases', stack: 'MongoDB, MySQL, PostgreSQL', icon: Database },
    { name: 'Cloud and delivery', stack: 'AWS EC2 and S3, Docker, GitHub Actions', icon: Cloud }
  ]

  const practices = [
    'API design and third-party integrations',
    'Authentication and role-based access control',
    'Database modeling and application troubleshooting',
    'Git, Postman, Swagger and OpenAPI'
  ]

  const slideInLeft = {
    initial: { opacity: 0, x: -100 },
    animate: { opacity: 1, x: 0 },
    transition: { duration: 0.8, ease: "easeOut" }
  }

  const slideInRight = {
    initial: { opacity: 0, x: 100 },
    animate: { opacity: 1, x: 0 },
    transition: { duration: 0.8, ease: "easeOut" }
  }

  return (
    <Section id="skills" className={`py-20 px-4 relative ${isDarkMode ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
      <div className="max-w-6xl mx-auto">
        <SectionTitle>Skills & Expertise</SectionTitle>
        
        <div className="grid md:grid-cols-2 gap-12">
          <motion.div
            variants={slideInLeft}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <h3 className={`text-2xl font-semibold mb-6 flex items-center ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`}>
              <Code className="mr-3" />
              Technical Skills
            </h3>
            <div className="space-y-6">
              {skills.map((skill, index) => (
                <motion.div
                  key={index}
                  className="space-y-2"
                  initial={{ opacity: 0, x: -50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <skill.icon className="w-5 h-5 text-blue-500 mr-2" />
                      <span className={`font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{skill.name}</span>
                    </div>
                  </div>
                  <p className={`pl-7 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>{skill.stack}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
          
          <motion.div
            variants={slideInRight}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <h3 className={`text-2xl font-semibold mb-6 flex items-center ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`}>
              <Layers className="mr-3" />
              How I Work
            </h3>
            <div className="space-y-4">
              {practices.map((practice, index) => (
                <motion.div
                  key={index}
                  className={`p-4 rounded-lg hover:shadow-lg transition-all duration-300 ${
                    isDarkMode 
                      ? 'bg-black/25 backdrop-blur-20 border border-white/10 shadow-lg' 
                      : 'bg-white/15 backdrop-blur-20 border border-white/20 shadow-lg'
                  }`}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.02, x: 10 }}
                >
                  <div className="flex items-center">
                    <GitBranch className="w-5 h-5 text-blue-500 mr-3" />
                    <span className={`font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{practice}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </Section>
  )
}

export default Skills 