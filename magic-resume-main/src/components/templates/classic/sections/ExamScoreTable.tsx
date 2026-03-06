import { motion } from "framer-motion";
import SectionWrapper from "../../shared/SectionWrapper";
import { GlobalSettings } from "@/types/resume";

interface ExamScoreTableProps {
  globalSettings?: GlobalSettings;
  customData?: {
    examScore?: {
      visible?: boolean;
      scores?: {
        english?: number;
        politics?: number;
        math?: number;
        major?: number;
        total?: number;
      };
    };
  };
}

const ExamScoreTable = ({ globalSettings, customData }: ExamScoreTableProps) => {
  const examScore = customData?.examScore;
  
  // 如果不可见或没有成绩数据，则不渲染
  if (!examScore?.visible || !examScore?.scores) {
    return null;
  }
  
  const { scores } = examScore;
  
  return (
    <SectionWrapper sectionId="exam-score" style={{ marginTop: `${globalSettings?.sectionSpacing || 8}px` }}>
      <motion.div layout="position">
        <h3 style={{ 
          fontSize: `${globalSettings?.headerSize || 16}px`, 
          fontWeight: "bold", 
          marginBottom: "4px",
          color: "#1a365d"
        }}>
          考研成绩
        </h3>
        <table style={{ 
          width: "100%", 
          borderCollapse: "collapse", 
          margin: "4px 0", 
          fontSize: "11px" 
        }}>
          <thead>
            <tr>
              <td style={{ 
                textAlign: "center", 
                padding: "4px", 
                border: "1px solid #1a365d", 
                fontWeight: "bold", 
                background: "#f7fafc" 
              }}>英语</td>
              <td style={{ 
                textAlign: "center", 
                padding: "4px", 
                border: "1px solid #1a365d", 
                fontWeight: "bold", 
                background: "#f7fafc" 
              }}>政治</td>
              <td style={{ 
                textAlign: "center", 
                padding: "4px", 
                border: "1px solid #1a365d", 
                fontWeight: "bold", 
                background: "#f7fafc" 
              }}>数学</td>
              <td style={{ 
                textAlign: "center", 
                padding: "4px", 
                border: "1px solid #1a365d", 
                fontWeight: "bold", 
                background: "#f7fafc" 
              }}>专业课</td>
              <td style={{ 
                textAlign: "center", 
                padding: "4px", 
                border: "1px solid #1a365d", 
                fontWeight: "bold", 
                background: "#e6f3ff" 
              }}>总分</td>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ 
                textAlign: "center", 
                padding: "4px", 
                border: "1px solid #1a365d" 
              }}>{scores.english}分</td>
              <td style={{ 
                textAlign: "center", 
                padding: "4px", 
                border: "1px solid #1a365d" 
              }}>{scores.politics}分</td>
              <td style={{ 
                textAlign: "center", 
                padding: "4px", 
                border: "1px solid #1a365d" 
              }}>{scores.math}分</td>
              <td style={{ 
                textAlign: "center", 
                padding: "4px", 
                border: "1px solid #1a365d" 
              }}>{scores.major}分</td>
              <td style={{ 
                textAlign: "center", 
                padding: "4px", 
                border: "1px solid #1a365d", 
                fontWeight: "bold", 
                background: "#e6f3ff" 
              }}>{scores.total}分</td>
            </tr>
          </tbody>
        </table>
      </motion.div>
    </SectionWrapper>
  );
};

export default ExamScoreTable;
