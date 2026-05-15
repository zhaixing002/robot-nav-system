import React from 'react';
import { Button } from 'antd';
import { ArrowUpOutlined, ArrowDownOutlined, ArrowLeftOutlined, ArrowRightOutlined } from '@ant-design/icons';

const DirectionPad: React.FC = () => {
  const btnStyle: React.CSSProperties = {
    width: 48,
    height: 48,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: 'none',
    background: 'rgba(255, 255, 255, 0.1)',
    backdropFilter: 'blur(8px)',
    color: '#fff',
    fontSize: 18,
    borderRadius: 8,
    cursor: 'pointer',
    transition: 'all 0.2s',
  };

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '48px 48px 48px',
        gridTemplateRows: '48px 48px 48px',
        gap: 4,
      }}
    >
      <div />
      <Button
        style={btnStyle}
        icon={<ArrowUpOutlined />}
        onMouseDown={() => console.log('Move Forward')}
      />
      <div />
      <Button
        style={btnStyle}
        icon={<ArrowLeftOutlined />}
        onMouseDown={() => console.log('Move Left')}
      />
      <Button
        style={{
          ...btnStyle,
          background: 'rgba(22, 119, 255, 0.4)',
          border: '2px solid rgba(22, 119, 255, 0.6)',
        }}
        icon={<div style={{ width: 12, height: 12, borderRadius: '50%', background: '#1677ff' }} />}
      />
      <Button
        style={btnStyle}
        icon={<ArrowRightOutlined />}
        onMouseDown={() => console.log('Move Right')}
      />
      <div />
      <Button
        style={btnStyle}
        icon={<ArrowDownOutlined />}
        onMouseDown={() => console.log('Move Backward')}
      />
      <div />
    </div>
  );
};

export default DirectionPad;
