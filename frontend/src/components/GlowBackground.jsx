import React from 'react';
import { motion } from 'framer-motion';

const GlowBackground = () => {
  return (
    <div className="mesh-glow">
      <motion.div
        animate={{
          x: [0, 200, 0],
          y: [0, 150, 0],
          scale: [1, 1.2, 1],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "linear"
        }}
        style={{
          width: '600px',
          height: '600px',
          background: 'rgba(0, 240, 255, 0.15)',
          top: '-10%',
          left: '-10%',
        }}
      />
      <motion.div
        animate={{
          x: [0, -250, 0],
          y: [0, 200, 0],
          scale: [1, 1.3, 1],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: "linear"
        }}
        style={{
          width: '500px',
          height: '500px',
          background: 'rgba(255, 0, 85, 0.1)',
          bottom: '10%',
          right: '-5%',
        }}
      />
      <motion.div
        animate={{
          x: [0, 150, 0],
          y: [0, -100, 0],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "linear"
        }}
        style={{
          width: '400px',
          height: '400px',
          background: 'rgba(0, 255, 102, 0.08)',
          top: '40%',
          left: '30%',
        }}
      />
    </div>
  );
};

export default GlowBackground;
