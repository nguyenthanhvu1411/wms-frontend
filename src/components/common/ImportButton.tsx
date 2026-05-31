import { Upload } from 'lucide-react';
import { Button } from '../ui/Button';

interface ImportButtonProps {
  onClick: () => void;
}

export const ImportButton = ({ onClick }: ImportButtonProps) => (
  <Button variant="outline" leftIcon={<Upload size={16} />} onClick={onClick}>
    Import
  </Button>
);
