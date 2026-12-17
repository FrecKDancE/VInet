import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { WORKS_CATEGORIES } from '../../data/worksCatalog';
import { formatMoney } from '../../utils/format';

export default function WorksStep({ collapsed, toggleCategory, isInCart, toggleWork }) {
  const { colors } = useTheme();

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 8 }} showsVerticalScrollIndicator={false}>
      {WORKS_CATEGORIES.map((cat) => {
        const isCollapsed = !!collapsed[cat.id];
        return (
          <View
            key={cat.id}
            style={[
              styles.categoryCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.borderStrong,
              },
            ]}
          >
            <Pressable onPress={() => toggleCategory(cat.id)} style={styles.categoryHeader}>
              <Text style={[styles.categoryTitle, { color: colors.textSecondary }]}>
                {cat.title}
              </Text>
              <Ionicons
                name={isCollapsed ? 'chevron-down' : 'chevron-up'}
                size={18}
                color={colors.textSecondary}
              />
            </Pressable>

            {!isCollapsed && (
              <View style={{ gap: 6, paddingHorizontal: 10, paddingBottom: 10 }}>
                {cat.works.map((w) => {
                  const active = isInCart(w.id);
                  return (
                    <Pressable
                      key={w.id}
                      onPress={() => toggleWork(w)}
                      style={[
                        styles.workRow,
                        {
                          backgroundColor: active ? colors.tabActive : colors.cardElevated,
                          borderColor: active ? colors.tabActive : colors.tabBarBorder,
                        },
                      ]}
                    >
                      <View style={{ flex: 1 }}>
                        <Text
                          style={{
                            color: active ? '#ffffff' : colors.text,
                            fontSize: 14,
                            fontWeight: '600',
                          }}
                        >
                          {w.title}
                        </Text>
                        <Text
                          style={{
                            color: active ? 'rgba(255,255,255,0.85)' : colors.textSecondary,
                            fontSize: 12,
                            marginTop: 2,
                          }}
                        >
                          {formatMoney(w.price)} / {w.unit}
                        </Text>
                      </View>
                      <Ionicons
                        name={active ? 'checkmark-circle' : 'add-circle-outline'}
                        size={22}
                        color={active ? '#ffffff' : colors.tabActive}
                      />
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  categoryCard: {
    marginTop: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  categoryTitle: {
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  workRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
  },
});