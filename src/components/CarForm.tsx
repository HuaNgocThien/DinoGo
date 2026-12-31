import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { Feather } from "@expo/vector-icons";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { colors, radius, spacing } from "../constants/theme";
import {
  CAR_CATEGORIES,
  CAR_FUEL_TYPES,
  CAR_STATUSES,
  CAR_TRANSMISSIONS,
  CarFormValues,
  carSchema,
  MAX_CAR_IMAGES,
} from "../schemas/carSchema";
import { CarImageUploadInput } from "../services/carService";
import { CarStatus } from "../types";
import {
  CATEGORY_LABELS,
  FUEL_TYPE_LABELS,
  TRANSMISSION_LABELS,
} from "../utils/carFilters";
import { formatPricePerDay } from "../utils/formatCurrency";

const STATUS_LABELS: Record<CarStatus, string> = {
  active: "Sẵn sàng",
  maintenance: "Bảo dưỡng",
  inactive: "Đã ẩn",
};

const POPULAR_BRANDS = [
  "Toyota",
  "Hyundai",
  "Honda",
  "Kia",
  "Mazda",
  "Mitsubishi",
  "Ford",
  "VinFast",
  "BMW",
  "Mercedes-Benz",
] as const;

const CUSTOM_BRAND_VALUE = "__custom__";
const SEAT_CHOICES = [4, 5, 7, 9];

interface SelectOption<T extends string | number> {
  label: string;
  value: T;
}

interface ActivePickerState {
  title: string;
  selectedValue: string | number;
  options: SelectOption<string | number>[];
  onSelect: (value: string | number) => void;
}

interface SelectedImageMeta {
  uri: string;
  width?: number;
}

export interface CarFormSubmitPayload {
  values: CarFormValues;
  imageItems: CarImageUploadInput[];
}

export interface CarFormProps {
  title: string;
  onBack: () => void;
  initialValues?: Partial<CarFormValues>;
  submitLabel: string;
  submittingText?: string;
  isSubmitting: boolean;
  serverError: string | null;
  onClearServerError?: () => void;
  onSubmit: (payload: CarFormSubmitPayload) => Promise<void> | void;
}

export function CarForm({
  title,
  onBack,
  initialValues,
  submitLabel,
  submittingText = "Đang lưu...",
  isSubmitting,
  serverError,
  onClearServerError,
  onSubmit,
}: CarFormProps) {
  const [imageMetaMap, setImageMetaMap] = useState<Record<string, number>>({});
  const [activePicker, setActivePicker] = useState<ActivePickerState | null>(
    null,
  );
  const [isCustomBrandMode, setIsCustomBrandMode] = useState(() => {
    const initialBrand = initialValues?.brand?.trim() ?? "";
    return (
      initialBrand.length > 0 &&
      !(POPULAR_BRANDS as readonly string[]).includes(initialBrand)
    );
  });

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CarFormValues>({
    resolver: zodResolver(carSchema),
    defaultValues: {
      name: initialValues?.name ?? "",
      brand: initialValues?.brand ?? "",
      year: initialValues?.year ?? new Date().getFullYear(),
      branch: initialValues?.branch ?? "",
      category: initialValues?.category ?? "suv",
      seats: initialValues?.seats ?? 5,
      transmission: initialValues?.transmission ?? "automatic",
      fuelType: initialValues?.fuelType ?? "petrol",
      plateNumber: initialValues?.plateNumber ?? "",
      pricePerDay: initialValues?.pricePerDay ?? 0,
      images: initialValues?.images ?? [],
      description: initialValues?.description ?? "",
      status: initialValues?.status ?? "active",
    },
  });

  const watchedImages = useWatch({ control, name: "images" });
  const watchedPrice = useWatch({ control, name: "pricePerDay" });

  const openPicker = (config: ActivePickerState) => {
    if (isSubmitting) return;
    Keyboard.dismiss();
    setActivePicker(config);
  };

  const handlePickImages = async () => {
    if (isSubmitting) return;

    const currentImages = watchedImages ?? [];
    const remainingSlots = MAX_CAR_IMAGES - currentImages.length;

    if (remainingSlots <= 0) {
      Alert.alert(
        "Đã đạt giới hạn ảnh",
        `Mỗi xe chỉ được tối đa ${MAX_CAR_IMAGES} hình ảnh.`,
      );
      return;
    }

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "Cần quyền truy cập thư viện ảnh",
        "Vui lòng cấp quyền truy cập ảnh trong Cài đặt thiết bị để chọn hình ảnh xe.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      selectionLimit: remainingSlots,
      quality: 1,
    });

    if (result.canceled || !result.assets?.length) {
      return;
    }

    const pickedMeta: SelectedImageMeta[] = result.assets
      .slice(0, remainingSlots)
      .map((asset) => ({
        uri: asset.uri,
        width: asset.width,
      }));

    setImageMetaMap((prev) => {
      const next = { ...prev };
      for (const item of pickedMeta) {
        if (item.width) {
          next[item.uri] = item.width;
        }
      }
      return next;
    });

    const nextUris = [...currentImages, ...pickedMeta.map((item) => item.uri)];
    setValue("images", nextUris, { shouldValidate: true, shouldDirty: true });
    onClearServerError?.();
  };

  const handleRemoveImage = (uriToRemove: string) => {
    if (isSubmitting) return;
    const nextUris = (watchedImages ?? []).filter((uri) => uri !== uriToRemove);
    setValue("images", nextUris, { shouldValidate: true, shouldDirty: true });
  };

  const handleFormSubmit = async (values: CarFormValues) => {
    const imageItems: CarImageUploadInput[] = values.images.map((uri) => {
      const width = imageMetaMap[uri];
      return width ? { uri, width } : uri;
    });

    await onSubmit({ values, imageItems });
  };

  const parseNumericInput = (text: string): number => {
    const digitsOnly = text.replace(/[^0-9]/g, "");
    if (!digitsOnly) return 0;
    return Number.parseInt(digitsOnly, 10);
  };

  const currentImages = watchedImages ?? [];

  return (
    <View style={styles.root}>
      <View style={styles.headerBar}>
        <Pressable
          onPress={onBack}
          disabled={isSubmitting}
          hitSlop={8}
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
          accessibilityLabel="Quay lại"
        >
          <Feather name="arrow-left" size={18} color="#111827" />
        </Pressable>

        <Text style={styles.headerTitle}>{title}</Text>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {serverError && (
            <View style={styles.errorBanner} accessibilityRole="alert">
              <Text style={styles.errorBannerText}>{serverError}</Text>
            </View>
          )}

          <View style={styles.uploadSection}>
            <Pressable
              onPress={() => void handlePickImages()}
              disabled={isSubmitting || currentImages.length >= MAX_CAR_IMAGES}
              style={({ pressed }) => [
                styles.uploadBox,
                errors.images && styles.uploadBoxError,
                currentImages.length >= MAX_CAR_IMAGES && styles.buttonDisabled,
                pressed && !isSubmitting && styles.pressed,
              ]}
            >
              <View style={styles.uploadIconCircle}>
                <Feather name="upload-cloud" size={20} color={colors.primary} />
              </View>
              <Text style={styles.uploadTitle}>
                + Thêm ảnh xe ({currentImages.length}/{MAX_CAR_IMAGES})
              </Text>
              <Text style={styles.uploadSubtitle}>
                Hỗ trợ định dạng JPG, PNG (Tự động nén tối ưu)
              </Text>
            </Pressable>

            {currentImages.length > 0 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.thumbRow}
              >
                {currentImages.map((uri, idx) => (
                  <View key={`${uri}-${idx}`} style={styles.thumbWrapper}>
                    <Image
                      source={{ uri }}
                      style={styles.thumbImage}
                      contentFit="cover"
                    />
                    <Pressable
                      onPress={() => handleRemoveImage(uri)}
                      disabled={isSubmitting}
                      style={styles.removeThumbBtn}
                      accessibilityLabel="Xóa ảnh"
                    >
                      <Feather name="x" size={14} color={colors.white} />
                    </Pressable>
                  </View>
                ))}
              </ScrollView>
            )}

            {errors.images?.message && (
              <Text style={styles.fieldError}>{errors.images.message}</Text>
            )}
          </View>

          <View style={styles.fieldsStack}>
            <View style={styles.field}>
              <Text style={styles.label}>Tên xe</Text>
              <Controller
                control={control}
                name="name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={[styles.inputBox, errors.name && styles.inputError]}
                    placeholder="Ví dụ: Mazda CX-5 2.0 Premium"
                    placeholderTextColor="#9CA3AF"
                    editable={!isSubmitting}
                    value={value}
                    onBlur={onBlur}
                    onChangeText={(text) => {
                      onClearServerError?.();
                      onChange(text);
                    }}
                  />
                )}
              />
              {errors.name?.message && (
                <Text style={styles.fieldError}>{errors.name.message}</Text>
              )}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Hãng xe</Text>
              <Controller
                control={control}
                name="brand"
                render={({ field: { onChange, onBlur, value } }) => (
                  <>
                    <Pressable
                      onPress={() =>
                        openPicker({
                          title: "Chọn hãng xe",
                          selectedValue: isCustomBrandMode
                            ? CUSTOM_BRAND_VALUE
                            : value,
                          options: [
                            ...POPULAR_BRANDS.map((brand) => ({
                              label: brand,
                              value: brand,
                            })),
                            {
                              label: "Hãng khác (nhập tay)...",
                              value: CUSTOM_BRAND_VALUE,
                            },
                          ],
                          onSelect: (selected) => {
                            onClearServerError?.();
                            if (selected === CUSTOM_BRAND_VALUE) {
                              setIsCustomBrandMode(true);
                              if (
                                (POPULAR_BRANDS as readonly string[]).includes(
                                  value,
                                )
                              ) {
                                onChange("");
                              }
                            } else {
                              setIsCustomBrandMode(false);
                              onChange(String(selected));
                            }
                          },
                        })
                      }
                      disabled={isSubmitting}
                      style={[
                        styles.selectBox,
                        errors.brand && styles.inputError,
                      ]}
                    >
                      <Text
                        style={[
                          styles.selectText,
                          !value && styles.placeholderText,
                        ]}
                        numberOfLines={1}
                      >
                        {isCustomBrandMode
                          ? value || "Hãng khác (nhập bên dưới)"
                          : value || "Chọn Hãng xe"}
                      </Text>
                      <Feather name="chevron-down" size={16} color="#6B7280" />
                    </Pressable>

                    {isCustomBrandMode && (
                      <TextInput
                        style={[
                          styles.inputBox,
                          styles.customBrandInput,
                          errors.brand && styles.inputError,
                        ]}
                        placeholder="Nhập tên hãng xe..."
                        placeholderTextColor="#9CA3AF"
                        editable={!isSubmitting}
                        value={value}
                        onBlur={onBlur}
                        onChangeText={(text) => {
                          onClearServerError?.();
                          onChange(text);
                        }}
                      />
                    )}
                  </>
                )}
              />
              {errors.brand?.message && (
                <Text style={styles.fieldError}>{errors.brand.message}</Text>
              )}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Chi nhánh nhận xe</Text>
              <Controller
                control={control}
                name="branch"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={[
                      styles.inputBox,
                      errors.branch && styles.inputError,
                    ]}
                    placeholder="Ví dụ: Quận 1, TP.HCM"
                    placeholderTextColor="#9CA3AF"
                    editable={!isSubmitting}
                    value={value}
                    onBlur={onBlur}
                    onChangeText={(text) => {
                      onClearServerError?.();
                      onChange(text);
                    }}
                  />
                )}
              />
              {errors.branch?.message && (
                <Text style={styles.fieldError}>{errors.branch.message}</Text>
              )}
            </View>

            <View style={styles.gridRow}>
              <View style={[styles.field, styles.flex]}>
                <Text style={styles.label}>Năm sản xuất</Text>
                <Controller
                  control={control}
                  name="year"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      style={[
                        styles.inputBox,
                        errors.year && styles.inputError,
                      ]}
                      placeholder="2024"
                      placeholderTextColor="#9CA3AF"
                      keyboardType="number-pad"
                      maxLength={4}
                      editable={!isSubmitting}
                      value={value ? String(value) : ""}
                      onBlur={onBlur}
                      onChangeText={(text) => {
                        onClearServerError?.();
                        onChange(parseNumericInput(text));
                      }}
                    />
                  )}
                />
                {errors.year?.message && (
                  <Text style={styles.fieldError}>{errors.year.message}</Text>
                )}
              </View>

              <View style={[styles.field, styles.flex]}>
                <Text style={styles.label}>Biển số</Text>
                <Controller
                  control={control}
                  name="plateNumber"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      style={[
                        styles.inputBox,
                        errors.plateNumber && styles.inputError,
                      ]}
                      placeholder="51K-123.45"
                      placeholderTextColor="#9CA3AF"
                      autoCapitalize="characters"
                      editable={!isSubmitting}
                      value={value}
                      onBlur={onBlur}
                      onChangeText={(text) => {
                        onClearServerError?.();
                        onChange(text);
                      }}
                    />
                  )}
                />
                {errors.plateNumber?.message && (
                  <Text style={styles.fieldError}>
                    {errors.plateNumber.message}
                  </Text>
                )}
              </View>
            </View>

            <View style={styles.gridRow}>
              <View style={[styles.field, styles.flex]}>
                <Text style={styles.label}>Loại xe</Text>
                <Controller
                  control={control}
                  name="category"
                  render={({ field: { onChange, value } }) => (
                    <Pressable
                      onPress={() =>
                        openPicker({
                          title: "Chọn loại xe",
                          selectedValue: value,
                          options: CAR_CATEGORIES.map((cat) => ({
                            label: CATEGORY_LABELS[cat],
                            value: cat,
                          })),
                          onSelect: (selected) => {
                            onClearServerError?.();
                            onChange(selected);
                          },
                        })
                      }
                      disabled={isSubmitting}
                      style={styles.selectBox}
                    >
                      <Text style={styles.selectText} numberOfLines={1}>
                        {CATEGORY_LABELS[value]}
                      </Text>
                      <Feather name="chevron-down" size={16} color="#6B7280" />
                    </Pressable>
                  )}
                />
              </View>

              <View style={[styles.field, styles.flex]}>
                <Text style={styles.label}>Hộp số</Text>
                <Controller
                  control={control}
                  name="transmission"
                  render={({ field: { onChange, value } }) => (
                    <Pressable
                      onPress={() =>
                        openPicker({
                          title: "Chọn hộp số",
                          selectedValue: value,
                          options: CAR_TRANSMISSIONS.map((item) => ({
                            label: TRANSMISSION_LABELS[item],
                            value: item,
                          })),
                          onSelect: (selected) => {
                            onClearServerError?.();
                            onChange(selected);
                          },
                        })
                      }
                      disabled={isSubmitting}
                      style={styles.selectBox}
                    >
                      <Text style={styles.selectText} numberOfLines={1}>
                        {TRANSMISSION_LABELS[value]}
                      </Text>
                      <Feather name="chevron-down" size={16} color="#6B7280" />
                    </Pressable>
                  )}
                />
              </View>
            </View>

            <View style={styles.gridRow}>
              <View style={[styles.field, styles.flex]}>
                <Text style={styles.label}>Nhiên liệu</Text>
                <Controller
                  control={control}
                  name="fuelType"
                  render={({ field: { onChange, value } }) => (
                    <Pressable
                      onPress={() =>
                        openPicker({
                          title: "Chọn nhiên liệu",
                          selectedValue: value,
                          options: CAR_FUEL_TYPES.map((item) => ({
                            label: FUEL_TYPE_LABELS[item],
                            value: item,
                          })),
                          onSelect: (selected) => {
                            onClearServerError?.();
                            onChange(selected);
                          },
                        })
                      }
                      disabled={isSubmitting}
                      style={styles.selectBox}
                    >
                      <Text style={styles.selectText} numberOfLines={1}>
                        {FUEL_TYPE_LABELS[value]}
                      </Text>
                      <Feather name="chevron-down" size={16} color="#6B7280" />
                    </Pressable>
                  )}
                />
              </View>

              <View style={[styles.field, styles.flex]}>
                <Text style={styles.label}>Số chỗ</Text>
                <Controller
                  control={control}
                  name="seats"
                  render={({ field: { onChange, value } }) => (
                    <Pressable
                      onPress={() =>
                        openPicker({
                          title: "Chọn số chỗ ngồi",
                          selectedValue: value,
                          options: SEAT_CHOICES.map((count) => ({
                            label: `${count} chỗ`,
                            value: count,
                          })),
                          onSelect: (selected) => {
                            onClearServerError?.();
                            onChange(Number(selected));
                          },
                        })
                      }
                      disabled={isSubmitting}
                      style={styles.selectBox}
                    >
                      <Text style={styles.selectText} numberOfLines={1}>
                        {value} chỗ
                      </Text>
                      <Feather name="chevron-down" size={16} color="#6B7280" />
                    </Pressable>
                  )}
                />
              </View>
            </View>

            <View style={styles.field}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>Giá thuê / ngày (VNĐ)</Text>
                {watchedPrice > 0 && (
                  <Text style={styles.pricePreview}>
                    {formatPricePerDay(watchedPrice)}
                  </Text>
                )}
              </View>
              <Controller
                control={control}
                name="pricePerDay"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={[
                      styles.inputBox,
                      errors.pricePerDay && styles.inputError,
                    ]}
                    placeholder="1200000"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="number-pad"
                    editable={!isSubmitting}
                    value={value ? String(value) : ""}
                    onBlur={onBlur}
                    onChangeText={(text) => {
                      onClearServerError?.();
                      onChange(parseNumericInput(text));
                    }}
                  />
                )}
              />
              {errors.pricePerDay?.message && (
                <Text style={styles.fieldError}>
                  {errors.pricePerDay.message}
                </Text>
              )}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Mô tả xe</Text>
              <Controller
                control={control}
                name="description"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={[
                      styles.inputBox,
                      styles.textArea,
                      errors.description && styles.inputError,
                    ]}
                    placeholder="Nhập các thông tin tiện ích, trang bị của xe..."
                    placeholderTextColor="#9CA3AF"
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                    editable={!isSubmitting}
                    value={value}
                    onBlur={onBlur}
                    onChangeText={(text) => {
                      onClearServerError?.();
                      onChange(text);
                    }}
                  />
                )}
              />
              {errors.description?.message && (
                <Text style={styles.fieldError}>
                  {errors.description.message}
                </Text>
              )}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Trạng thái ban đầu</Text>
              <Controller
                control={control}
                name="status"
                render={({ field: { onChange, value } }) => (
                  <Pressable
                    onPress={() =>
                      openPicker({
                        title: "Chọn trạng thái vận hành",
                        selectedValue: value,
                        options: CAR_STATUSES.map((item) => ({
                          label: STATUS_LABELS[item],
                          value: item,
                        })),
                        onSelect: (selected) => {
                          onClearServerError?.();
                          onChange(selected);
                        },
                      })
                    }
                    disabled={isSubmitting}
                    style={styles.selectBox}
                  >
                    <Text style={styles.selectText}>
                      {STATUS_LABELS[value]}
                    </Text>
                    <Feather name="chevron-down" size={16} color="#6B7280" />
                  </Pressable>
                )}
              />
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Pressable
            onPress={() => void handleSubmit(handleFormSubmit)()}
            disabled={isSubmitting}
            style={({ pressed }) => [
              styles.submitButton,
              isSubmitting && styles.buttonDisabled,
              pressed && !isSubmitting && styles.pressed,
            ]}
          >
            {isSubmitting ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator color={colors.white} size="small" />
                <Text style={styles.submitButtonText}>{submittingText}</Text>
              </View>
            ) : (
              <Text style={styles.submitButtonText}>{submitLabel}</Text>
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <Modal
        visible={activePicker !== null}
        animationType="slide"
        transparent
        onRequestClose={() => setActivePicker(null)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setActivePicker(null)}
          />
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{activePicker?.title}</Text>
              <Pressable onPress={() => setActivePicker(null)} hitSlop={8}>
                <Feather name="x" size={20} color="#111827" />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.modalOptions}
            >
              {activePicker?.options.map((opt) => {
                const isSelected = activePicker.selectedValue === opt.value;
                return (
                  <Pressable
                    key={String(opt.value)}
                    onPress={() => {
                      activePicker.onSelect(opt.value);
                      setActivePicker(null);
                    }}
                    style={({ pressed }) => [
                      styles.modalOptionRow,
                      isSelected && styles.modalOptionRowSelected,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text
                      style={[
                        styles.modalOptionText,
                        isSelected && styles.modalOptionTextSelected,
                      ]}
                    >
                      {opt.label}
                    </Text>
                    {isSelected && (
                      <Feather name="check" size={18} color={colors.primary} />
                    )}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.white,
  },
  flex: {
    flex: 1,
  },
  headerBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F8F9FA",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  scrollContent: {
    padding: spacing.lg,
    gap: 20,
    paddingBottom: spacing.xl,
  },
  errorBanner: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: radius.md,
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
  },
  errorBannerText: {
    fontSize: 13,
    color: colors.danger,
    lineHeight: 18,
  },
  uploadSection: {
    gap: 12,
  },
  uploadBox: {
    width: "100%",
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#9CA3AF",
    borderRadius: radius.lg,
    padding: spacing.lg,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: colors.white,
  },
  uploadBoxError: {
    borderColor: colors.danger,
  },
  uploadIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#F8F9FA",
    alignItems: "center",
    justifyContent: "center",
  },
  uploadTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.primary,
  },
  uploadSubtitle: {
    fontSize: 12,
    color: "#9CA3AF",
    textAlign: "center",
  },
  thumbRow: {
    gap: 10,
  },
  thumbWrapper: {
    width: 88,
    height: 70,
    borderRadius: 10,
    overflow: "hidden",
    position: "relative",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  thumbImage: {
    width: "100%",
    height: "100%",
  },
  removeThumbBtn: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "rgba(17, 24, 39, 0.75)",
    alignItems: "center",
    justifyContent: "center",
  },
  fieldsStack: {
    gap: spacing.md,
  },
  gridRow: {
    flexDirection: "row",
    gap: 12,
  },
  field: {
    gap: 6,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#4B5563",
  },
  pricePreview: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.primary,
  },
  inputBox: {
    height: 48,
    backgroundColor: "#F8F9FA",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    fontSize: 14,
    color: "#111827",
  },
  customBrandInput: {
    marginTop: 6,
  },
  textArea: {
    height: 96,
    paddingTop: 12,
    paddingBottom: 12,
  },
  selectBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    height: 48,
    backgroundColor: "#F8F9FA",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    paddingHorizontal: spacing.md,
  },
  selectText: {
    flex: 1,
    fontSize: 14,
    color: "#111827",
  },
  placeholderText: {
    color: "#9CA3AF",
  },
  inputError: {
    borderColor: colors.danger,
  },
  fieldError: {
    fontSize: 12,
    color: colors.danger,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    backgroundColor: colors.white,
  },
  submitButton: {
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  submitButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.white,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  pressed: {
    opacity: 0.85,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.45)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "65%",
    paddingTop: 16,
    paddingBottom: spacing.xl,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },
  modalOptions: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  modalOptionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  modalOptionRowSelected: {
    backgroundColor: "#F1F5F9",
  },
  modalOptionText: {
    fontSize: 15,
    color: "#111827",
  },
  modalOptionTextSelected: {
    fontWeight: "600",
    color: colors.primary,
  },
});
