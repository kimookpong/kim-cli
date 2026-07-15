import React from 'react';
import { Box, Text } from 'ink';
import Gradient from 'ink-gradient';
import BigText from 'ink-big-text';

type BannerProps = {
  showTips?: boolean;
  subtitle?: string;
};

export const Banner: React.FC<BannerProps> = ({ showTips = false, subtitle }) => {
  return (
    <Box flexDirection="column" marginBottom={1}>
      <Box flexDirection="row" alignItems="center">
        <Text color="yellow">
          <BigText text="> " font="block" />
        </Text>
        <Text color="red">
          <BigText text="KIM " font="block" />
        </Text>
        <Gradient colors={['gray', 'white', 'green']}>
          <BigText text="CLI" font="block" />
        </Gradient>
      </Box>

      {subtitle && (
        <Box flexDirection="column" marginTop={1}>
          <Text>{subtitle}</Text>
        </Box>
      )}

      {showTips && (
        <Box flexDirection="column" marginTop={1}>
          <Text>คำแนะนำในการเริ่มต้น:</Text>
          <Text>1. สอบถาม, แก้ไขไฟล์, หรือรันคำสั่งต่างๆ</Text>
          <Text>2. ระบุรายละเอียดให้ชัดเจนเพื่อให้ได้ผลลัพธ์ที่ดีที่สุด</Text>
          <Text>3. พิมพ์ /help เพื่อดูข้อมูลเพิ่มเติม</Text>
        </Box>
      )}
    </Box>
  );
};
