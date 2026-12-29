import React, { useState, useEffect, useMemo } from 'react';
import FormControl from '@mui/material/FormControl';
import Select from 'react-select';
import style from "./../MetaDataForm.module.css";

const SchemaVersionDropdown = ({ field, form, onChange, schemaVersion, dataType }) => {
  const options = useMemo(() => {
    if (dataType === "osw") {
      return [
        { value: "v0.4", label: "v0.4" },
      ];
    }
    if (dataType === "pathways") {
      return [{ value: "v1.0", label: "v1.0" }];
    }
    if (dataType === "flex") {
      return [{ value: "v2.0", label: "v2.0" }];
    }
    return [
      { value: "v0.4", label: "v0.4" },
    ];
  }, [dataType]);

  const [currentValue, setCurrentValue] = useState(null);

  useEffect(() => {
    if (schemaVersion !== undefined && schemaVersion !== null) {
      const selectedOption = options.find((option) => option.value === schemaVersion);
      // An older version (e.g. v0.3) is not in the options, so the field starts empty
      // and the user picks v0.4 from the dropdown.
      setCurrentValue(selectedOption ?? "");
    } else {
      setCurrentValue(null);
    }
  }, [schemaVersion, options]);

  const handleChange = (selectedOption) => {
    const value = selectedOption ? selectedOption.value : "";
    form.setFieldValue(field.name, value);
    if (onChange) {
      onChange(value);
    }
    setCurrentValue(selectedOption);
  };

  return (
    <div>
      <FormControl fullWidth>
        <Select
          inputId='schema_version'
          className={style.customPlaceholder}
          placeholder="Select Schema Version"
          isSearchable={false}
          value={currentValue}
          onChange={handleChange}
          options={options}
          components={{
            IndicatorSeparator: () => null
          }}
          required
        />
      </FormControl>
    </div>
  );
};

export default SchemaVersionDropdown;
