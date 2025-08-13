import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../context/AppContext';
import StyledInput from '../StyledInput';
import ActionButton from '../ActionButton';
import { Save } from 'lucide-react';

const ProfileSettings = () => {
  const { settings, setSettings, dataService } = useAppContext();
  const [profile, setProfile] = useState({ name: '', address: '', phone: '' });

  useEffect(() => {
    if (settings.profile) {
      setProfile(settings.profile);
    }
  }, [settings.profile]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (dataService) {
      const success = await dataService.saveSettings({ profile });
      if (success) {
        setSettings(prev => ({ ...prev, profile }));
      }
    }
  };

  return (
    <div className="space-y-4 max-w-lg">
      <h2 className="text-xl font-semibold text-on-surface">Профіль Сервісного Центру</h2>
      <p className="text-on-surface-variant">Ця інформація буде використовуватись у друкованих документах.</p>
      <StyledInput label="Назва компанії" name="name" value={profile.name || ''} onChange={handleChange} />
      <StyledInput label="Адреса" name="address" value={profile.address || ''} onChange={handleChange} />
      <StyledInput label="Телефон" name="phone" value={profile.phone || ''} onChange={handleChange} />
      <div className="pt-4">
        <ActionButton text="Зберегти профіль" icon={Save} onClick={handleSave} variant="filled" />
      </div>
    </div>
  );
};

export default ProfileSettings;